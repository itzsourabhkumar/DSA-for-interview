/**
 * Capacity-based, multi-track study scheduler (pure, frontend-only).
 *
 * Model
 * - Every calendar day has a number of available study minutes (by weekday).
 * - A fixed percentage of each day is kept free as a revision / catch-up buffer.
 * - The remaining "usable" minutes are split between tracks by priority shares
 *   (e.g. DSA 60%, Python 25%, System Design 15%). Each track only ever uses its
 *   own share, so rescheduling one track cannot change another track's days.
 * - When a track has no remaining work, its share is redistributed to the
 *   unfinished tracks from the next day on (the one explicit cross-track rule).
 * - Tasks are placed strictly in order within their track. A task larger than the
 *   day's remaining budget is split into sessions over consecutive study days.
 *   Sessions shorter than MIN_SESSION_MINUTES are avoided by leaving small
 *   leftovers as slack instead of starting a new task.
 *
 * Inputs that make the schedule editable
 * - anchors: "task X starts on or after date D" (module/question date edits).
 *   Only X and later tasks of the same track can move; earlier tasks never do.
 * - frozen: tasks pinned to fixed sessions (e.g. completed history). They are
 *   not re-placed and they consume their track's budget on those days.
 * - resumeFrom: per-track first date on which pending (non-frozen) work may be
 *   placed. Used to reschedule overdue work from "today" after a plan change.
 *
 * Tasks that do not fit before the plan end date are still scheduled (projected)
 * past the end and flagged `beyondEnd`, so nothing is ever silently dropped.
 */
import { fromDayNumber, toDayNumber } from './dates';

export const MIN_SESSION_MINUTES = 10;
/** Safety limit for projecting work past the end date. */
const MAX_PROJECTION_DAYS = 6 * 366;

export interface SchedTask {
  id: string;
  track: string;
  minutes: number;
}

export interface SchedTrack {
  id: string;
  /** Relative priority share, e.g. 60. Tracks are listed in priority order. */
  share: number;
  tasks: SchedTask[];
}

export interface Session {
  date: string;
  minutes: number;
}

/** Minutes available per weekday, index 0 = Sunday … 6 = Saturday. */
export type WeeklyAvailability = [number, number, number, number, number, number, number];

export interface ScheduleInput {
  start: string;
  end: string;
  availability: WeeklyAvailability;
  /** Percentage (0–90) of each day kept free for revision and catch-up. */
  bufferPct: number;
  tracks: SchedTrack[];
  anchors?: Record<string, string>;
  frozen?: Record<string, Session[]>;
  resumeFrom?: Record<string, string>;
}

export interface ScheduledTask {
  id: string;
  track: string;
  minutes: number;
  sessions: Session[];
  /** First session date. */
  start: string;
  /** Last session date: the target / due date. */
  date: string;
  beyondEnd: boolean;
  frozen: boolean;
  anchored: boolean;
}

export interface DayPlan {
  date: string;
  /** Total available minutes for the day (before the buffer). */
  available: number;
  /** Minutes of planned work across all tracks. */
  planned: number;
  byTrack: Record<string, number>;
  sessions: { taskId: string; track: string; minutes: number; part: number; parts: number }[];
}

export interface TrackSummary {
  track: string;
  totalMinutes: number;
  /** Date the last task of the track is due (may be past the end date). */
  finish: string | null;
  beyondEnd: number;
  beyondEndMinutes: number;
  unscheduled: number;
}

export interface ScheduleResult {
  tasks: Map<string, ScheduledTask>;
  days: Map<string, DayPlan>;
  tracks: Record<string, TrackSummary>;
  start: string;
  end: string;
}

function weekday(day: number): number {
  // Day 0 (1970-01-01) was a Thursday.
  return (((day + 4) % 7) + 7) % 7;
}

export function computeSchedule(input: ScheduleInput): ScheduleResult {
  const start = toDayNumber(input.start);
  const end = toDayNumber(input.end);
  const result: ScheduleResult = {
    tasks: new Map(),
    days: new Map(),
    tracks: {},
    start: input.start,
    end: input.end,
  };
  if (start === null || end === null || end < start) return result;

  const anchors = input.anchors ?? {};
  const frozen = input.frozen ?? {};
  const buffer = Math.min(Math.max(input.bufferPct, 0), 90) / 100;
  const weeklyTotal = input.availability.reduce((a, b) => a + Math.max(0, b), 0);

  const dayPlan = (day: number): DayPlan => {
    const date = fromDayNumber(day);
    let plan = result.days.get(date);
    if (!plan) {
      plan = { date, available: Math.max(0, input.availability[weekday(day)]), planned: 0, byTrack: {}, sessions: [] };
      result.days.set(date, plan);
    }
    return plan;
  };

  // ---- Frozen tasks: fixed sessions that consume their track's budget. -------------------
  const frozenUse = new Map<string, number>(); // `${track}|${day}` -> minutes
  const taskTrack = new Map<string, string>();
  for (const track of input.tracks) for (const t of track.tasks) taskTrack.set(t.id, track.id);

  for (const track of input.tracks) {
    for (const task of track.tasks) {
      const sessions = frozen[task.id];
      if (!sessions?.length) continue;
      const valid = sessions.filter((s) => toDayNumber(s.date) !== null && s.minutes >= 0);
      if (!valid.length) continue;
      const sorted = [...valid].sort((a, b) => a.date.localeCompare(b.date));
      sorted.forEach((s, i) => {
        const day = toDayNumber(s.date)!;
        const key = `${track.id}|${day}`;
        frozenUse.set(key, (frozenUse.get(key) ?? 0) + s.minutes);
        const plan = dayPlan(day);
        plan.planned += s.minutes;
        plan.byTrack[track.id] = (plan.byTrack[track.id] ?? 0) + s.minutes;
        plan.sessions.push({ taskId: task.id, track: track.id, minutes: s.minutes, part: i + 1, parts: sorted.length });
      });
      result.tasks.set(task.id, {
        id: task.id,
        track: track.id,
        minutes: task.minutes,
        sessions: sorted,
        start: sorted[0].date,
        date: sorted[sorted.length - 1].date,
        beyondEnd: toDayNumber(sorted[sorted.length - 1].date)! > end,
        frozen: true,
        anchored: false,
      });
    }
  }

  // ---- Pending work queues per track. -------------------------------------------------
  interface Queue {
    track: SchedTrack;
    pending: SchedTask[];
    index: number;
    remaining: number; // minutes left on pending[index]
    sessions: Session[];
    earliest: number; // first day pending work may be placed
    finishedOn: number | null;
  }
  const queues: Queue[] = input.tracks.map((track) => {
    const pending = track.tasks.filter((t) => !result.tasks.has(t.id));
    const resume = toDayNumber(input.resumeFrom?.[track.id] ?? '') ?? start;
    return {
      track,
      pending,
      index: 0,
      remaining: pending[0] ? Math.max(1, Math.round(pending[0].minutes)) : 0,
      sessions: [],
      earliest: Math.max(start, resume),
      finishedOn: pending.length === 0 ? start - 1 : null,
    };
  });

  const finishTask = (q: Queue, day: number) => {
    const task = q.pending[q.index];
    result.tasks.set(task.id, {
      id: task.id,
      track: q.track.id,
      minutes: task.minutes,
      sessions: q.sessions,
      start: q.sessions[0].date,
      date: q.sessions[q.sessions.length - 1].date,
      beyondEnd: day > end,
      frozen: false,
      anchored: task.id in anchors,
    });
    const parts = q.sessions.length;
    q.sessions.forEach((s, i) => {
      const plan = result.days.get(s.date)!;
      const entry = plan.sessions.find((x) => x.taskId === task.id && x.part === i + 1);
      if (entry) entry.parts = parts;
    });
    q.sessions = [];
    q.index++;
    q.remaining = q.index < q.pending.length ? Math.max(1, Math.round(q.pending[q.index].minutes)) : 0;
    if (q.index >= q.pending.length) q.finishedOn = day;
  };

  if (weeklyTotal > 0) {
    const lastDay = end + MAX_PROJECTION_DAYS;
    for (let day = start; day <= lastDay; day++) {
      if (queues.every((q) => q.finishedOn !== null)) break;
      const available = Math.max(0, input.availability[weekday(day)]);
      if (available === 0) continue;
      const usable = available * (1 - buffer);

      // Shares are normalised over tracks that still had work at the start of the day.
      const active = queues.filter((q) => q.finishedOn === null || q.finishedOn >= day);
      const shareSum = active.reduce((s, q) => s + Math.max(0, q.track.share), 0);
      if (shareSum <= 0) continue;

      for (const q of active) {
        let budget = Math.floor((usable * Math.max(0, q.track.share)) / shareSum);
        budget -= frozenUse.get(`${q.track.id}|${day}`) ?? 0;
        if (q.finishedOn !== null || day < q.earliest) continue;

        while (budget > 0 && q.index < q.pending.length) {
          const task = q.pending[q.index];
          const anchor = toDayNumber(anchors[task.id] ?? '');
          if (q.sessions.length === 0 && anchor !== null && day < anchor) break;
          // Split long tasks into sessions, but never create a session (or leave a
          // remainder) shorter than MIN_SESSION_MINUTES; leftover minutes stay as slack.
          let minutes = q.remaining;
          if (q.remaining > budget) {
            minutes = Math.min(budget, q.remaining - MIN_SESSION_MINUTES);
            if (minutes < MIN_SESSION_MINUTES) break;
          }
          const date = fromDayNumber(day);
          q.sessions.push({ date, minutes });
          const plan = dayPlan(day);
          plan.planned += minutes;
          plan.byTrack[q.track.id] = (plan.byTrack[q.track.id] ?? 0) + minutes;
          plan.sessions.push({ taskId: task.id, track: q.track.id, minutes, part: q.sessions.length, parts: 0 });
          budget -= minutes;
          q.remaining -= minutes;
          if (q.remaining <= 0) finishTask(q, day);
        }
      }
    }
  }

  // ---- Summaries. -------------------------------------------------------------------------
  for (const q of queues) {
    let finish: string | null = null;
    let beyondEnd = 0;
    let beyondEndMinutes = 0;
    let totalMinutes = 0;
    let unscheduled = 0;
    for (const task of q.track.tasks) {
      totalMinutes += task.minutes;
      const s = result.tasks.get(task.id);
      if (!s) {
        unscheduled++;
        continue;
      }
      if (!finish || s.date > finish) finish = s.date;
      if (s.beyondEnd) {
        beyondEnd++;
        beyondEndMinutes += task.minutes;
      }
    }
    result.tracks[q.track.id] = { track: q.track.id, totalMinutes, finish, beyondEnd, beyondEndMinutes, unscheduled };
  }
  return result;
}

// ---------------------------------------------------------------------------------------------
// Diffing, used to preview the effect of a change before the user confirms it.
// ---------------------------------------------------------------------------------------------

export interface TrackDiff {
  track: string;
  moved: number;
  /** Largest shift in days of a task's due date (positive = later). */
  maxShiftDays: number;
  minShiftDays: number;
  finishBefore: string | null;
  finishAfter: string | null;
  beyondBefore: number;
  beyondAfter: number;
}

export function diffSchedules(before: ScheduleResult, after: ScheduleResult, trackIds: string[]): Record<string, TrackDiff> {
  const out: Record<string, TrackDiff> = {};
  for (const track of trackIds) {
    out[track] = {
      track,
      moved: 0,
      maxShiftDays: 0,
      minShiftDays: 0,
      finishBefore: before.tracks[track]?.finish ?? null,
      finishAfter: after.tracks[track]?.finish ?? null,
      beyondBefore: before.tracks[track]?.beyondEnd ?? 0,
      beyondAfter: after.tracks[track]?.beyondEnd ?? 0,
    };
  }
  for (const [id, a] of after.tasks) {
    const b = before.tasks.get(id);
    const d = out[a.track];
    if (!d) continue;
    if (!b) {
      d.moved++;
      continue;
    }
    if (b.date !== a.date || b.start !== a.start) {
      d.moved++;
      const shift = (toDayNumber(a.date) ?? 0) - (toDayNumber(b.date) ?? 0);
      d.maxShiftDays = Math.max(d.maxShiftDays, shift);
      d.minShiftDays = Math.min(d.minShiftDays, shift);
    }
  }
  return out;
}

/** Earliest date on which every track's work fits with the given input (null if never). */
export function requiredEndDate(result: ScheduleResult): string | null {
  let latest: string | null = null;
  for (const t of Object.values(result.tracks)) {
    if (t.unscheduled > 0) return null;
    if (t.finish && (!latest || t.finish > latest)) latest = t.finish;
  }
  return latest;
}
