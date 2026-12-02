/**
 * Persisted learning-plan settings and the pure operations that change them.
 *
 * The schedule itself is never stored: it is recomputed from these settings by the
 * scheduler. Only user intent is stored:
 *   - the date range, weekly availability, track priorities and buffer,
 *   - anchors from module / question date edits ("start on or after"),
 *   - frozen sessions for completed history, and per-track resume dates.
 *
 * Every change goes through one of the `with*` helpers below, then through a
 * confirmation dialog that previews `computeSchedule(next)` against the current one.
 */
import { toDayNumber } from '../../lib/dates';
import {
  computeSchedule,
  type ScheduleInput,
  type ScheduleResult,
  type Session,
  type WeeklyAvailability,
} from '../../lib/scheduler';
import { validateRange } from '../../lib/scheduling';
import { TASK_BY_ID, TASKS_BY_TRACK, TRACKS, type TrackId } from './catalog';

export const PLAN_VERSION = 2;

export interface Availability {
  /** Minutes per weekday (Mon–Fri). */
  weekday: number;
  saturday: number;
  sunday: number;
}

/** The user-editable part of the plan (Plan Settings form). */
export interface PlanCore {
  startDate: string;
  endDate: string;
  availability: Availability;
  /** Priority shares in percent, summing to 100. */
  shares: Record<TrackId, number>;
  /** Percent of each day kept free for revision and catch-up. */
  bufferPct: number;
}

export interface PlanSettings extends PlanCore {
  version: typeof PLAN_VERSION;
  anchors: Record<string, string>;
  frozen: Record<string, Session[]>;
  resumeFrom: Partial<Record<TrackId, string>>;
}

export const DEFAULT_START_DATE = '2026-12-02';
export const DEFAULT_END_DATE = '2027-03-02';

export const DEFAULT_CORE: PlanCore = {
  startDate: DEFAULT_START_DATE,
  endDate: DEFAULT_END_DATE,
  availability: { weekday: 90, saturday: 240, sunday: 240 },
  shares: { dsa: 60, python: 25, sd: 15 },
  bufferPct: 10,
};

export function defaultSettings(): PlanSettings {
  return { version: PLAN_VERSION, ...structuredClone(DEFAULT_CORE), anchors: {}, frozen: {}, resumeFrom: {} };
}

export function coreOf(s: PlanCore): PlanCore {
  return {
    startDate: s.startDate,
    endDate: s.endDate,
    availability: { ...s.availability },
    shares: { ...s.shares },
    bufferPct: s.bufferPct,
  };
}

export function sameCore(a: PlanCore, b: PlanCore): boolean {
  return JSON.stringify(coreOf(a)) === JSON.stringify(coreOf(b));
}

export function weeklyAvailability(a: Availability): WeeklyAvailability {
  return [a.sunday, a.weekday, a.weekday, a.weekday, a.weekday, a.weekday, a.saturday];
}

export function weeklyMinutes(a: Availability): number {
  return a.weekday * 5 + a.saturday + a.sunday;
}

/** Returns human-readable problems with a core plan, or [] if it is valid. */
export function validateCore(core: PlanCore): string[] {
  const errors: string[] = [];
  const range = validateRange(core.startDate, core.endDate);
  if (!range.ok) errors.push(range.error);
  const { weekday, saturday, sunday } = core.availability;
  for (const [label, v] of [
    ['Weekday', weekday],
    ['Saturday', saturday],
    ['Sunday', sunday],
  ] as const) {
    if (!Number.isFinite(v) || v < 0 || v > 16 * 60) errors.push(`${label} study time must be between 0 and 16 hours.`);
  }
  if (weekday + saturday + sunday <= 0) errors.push('Add some study time to at least one day of the week.');
  const shares = TRACKS.map((t) => core.shares[t]);
  if (shares.some((s) => !Number.isFinite(s) || s < 0)) errors.push('Priority shares must be zero or more.');
  else if (Math.round(shares.reduce((a, b) => a + b, 0)) !== 100) errors.push('Priority shares must add up to 100%.');
  if (!Number.isFinite(core.bufferPct) || core.bufferPct < 0 || core.bufferPct > 50) {
    errors.push('Revision buffer must be between 0% and 50%.');
  }
  return errors;
}

export function buildScheduleInput(s: PlanSettings): ScheduleInput {
  return {
    start: s.startDate,
    end: s.endDate,
    availability: weeklyAvailability(s.availability),
    bufferPct: s.bufferPct,
    tracks: TRACKS.map((t) => ({
      id: t,
      share: s.shares[t],
      tasks: TASKS_BY_TRACK[t].map((task) => ({ id: task.id, track: t, minutes: task.minutes })),
    })),
    anchors: s.anchors,
    frozen: s.frozen,
    resumeFrom: s.resumeFrom,
  };
}

export function scheduleFor(s: PlanSettings): ScheduleResult {
  return computeSchedule(buildScheduleInput(s));
}

// ---------------------------------------------------------------------------------------------
// Change operations
// ---------------------------------------------------------------------------------------------

export interface ChangeContext {
  today: string;
  /** Completed task id -> local completion date ('' when unknown, e.g. legacy data). */
  completedAt: Map<string, string>;
  /** The schedule currently shown to the user. */
  current: ScheduleResult;
}

/**
 * Freezes completed tasks so a plan-wide recalculation does not move finished work.
 * - Completed tasks already scheduled on or before today keep their sessions.
 * - Tasks completed ahead of schedule are pinned to their completion date, so they
 *   stop reserving future study time.
 */
function freezeCompleted(ctx: ChangeContext): Record<string, Session[]> {
  const frozen: Record<string, Session[]> = {};
  for (const [id, at] of ctx.completedAt) {
    const task = TASK_BY_ID.get(id);
    if (!task) continue;
    const scheduled = ctx.current.tasks.get(id);
    if (scheduled && scheduled.date <= ctx.today) {
      frozen[id] = scheduled.sessions.map((s) => ({ ...s }));
    } else {
      const date = at && toDayNumber(at) !== null && at <= ctx.today ? at : ctx.today;
      frozen[id] = [{ date, minutes: task.minutes }];
    }
  }
  return frozen;
}

/**
 * Plan-wide change (date range, availability, priorities, buffer).
 * Completed work stays where it is; all pending work — including overdue tasks — is
 * rescheduled from today (or the new start date, if later). Anchors are kept.
 */
export function withCoreChange(s: PlanSettings, core: PlanCore, ctx: ChangeContext): PlanSettings {
  const resume = core.startDate > ctx.today ? core.startDate : ctx.today;
  return {
    ...s,
    ...coreOf(core),
    frozen: freezeCompleted(ctx),
    resumeFrom: Object.fromEntries(TRACKS.map((t) => [t, resume])),
  };
}

/** Same settings, but overdue pending work is moved to start from today. */
export function withCatchUp(s: PlanSettings, ctx: ChangeContext): PlanSettings {
  return withCoreChange(s, s, ctx);
}

/** Default date range and study settings; custom module/question dates are cleared. */
export function withReset(s: PlanSettings, ctx: ChangeContext): PlanSettings {
  return { ...withCoreChange(s, DEFAULT_CORE, ctx), anchors: {} };
}

/**
 * Module / sub-module / question date edit: the task (and, by order, everything
 * after it in the same track) starts on or after `date`. Earlier tasks and other
 * tracks are untouched. `date = null` removes a custom date.
 */
export function withAnchor(s: PlanSettings, taskId: string, date: string | null): PlanSettings {
  const anchors = { ...s.anchors };
  if (date) anchors[taskId] = date;
  else delete anchors[taskId];
  // An explicit date also wins over any frozen placement of that task.
  const frozen = { ...s.frozen };
  if (date) delete frozen[taskId];
  return { ...s, anchors, frozen };
}

// ---------------------------------------------------------------------------------------------
// Persistence (versioned, with migration from earlier versions)
// ---------------------------------------------------------------------------------------------

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function num(v: unknown, fallback: number): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
}

/**
 * Parses stored settings. `legacy` are values from older keys (v1 plan dates, or the
 * very first version that kept dates with DSA progress) used when no v2 data exists.
 */
export function parseSettings(stored: unknown, legacy: unknown[] = []): PlanSettings {
  const base = defaultSettings();
  if (isObject(stored) && stored.version === PLAN_VERSION) {
    const av = isObject(stored.availability) ? stored.availability : {};
    const sh = isObject(stored.shares) ? stored.shares : {};
    const core: PlanCore = {
      startDate: typeof stored.startDate === 'string' ? stored.startDate : base.startDate,
      endDate: typeof stored.endDate === 'string' ? stored.endDate : base.endDate,
      availability: {
        weekday: num(av.weekday, base.availability.weekday),
        saturday: num(av.saturday, base.availability.saturday),
        sunday: num(av.sunday, base.availability.sunday),
      },
      shares: {
        dsa: num(sh.dsa, base.shares.dsa),
        python: num(sh.python, base.shares.python),
        sd: num(sh.sd, base.shares.sd),
      },
      bufferPct: num(stored.bufferPct, base.bufferPct),
    };
    const safeCore = validateCore(core).length === 0 ? core : coreOf(base);

    const anchors: Record<string, string> = {};
    if (isObject(stored.anchors)) {
      for (const [id, d] of Object.entries(stored.anchors)) {
        if (TASK_BY_ID.has(id) && typeof d === 'string' && toDayNumber(d) !== null) anchors[id] = d;
      }
    }
    const frozen: Record<string, Session[]> = {};
    if (isObject(stored.frozen)) {
      for (const [id, list] of Object.entries(stored.frozen)) {
        if (!TASK_BY_ID.has(id) || !Array.isArray(list)) continue;
        const sessions = list.filter(
          (x): x is Session =>
            isObject(x) && typeof x.date === 'string' && toDayNumber(x.date) !== null && typeof x.minutes === 'number',
        );
        if (sessions.length) frozen[id] = sessions;
      }
    }
    const resumeFrom: Partial<Record<TrackId, string>> = {};
    if (isObject(stored.resumeFrom)) {
      for (const t of TRACKS) {
        const d = stored.resumeFrom[t];
        if (typeof d === 'string' && toDayNumber(d) !== null) resumeFrom[t] = d;
      }
    }
    return { ...base, ...safeCore, anchors, frozen, resumeFrom };
  }

  // Migrate dates from older versions.
  for (const old of [stored, ...legacy]) {
    if (isObject(old) && typeof old.startDate === 'string' && typeof old.endDate === 'string') {
      if (validateRange(old.startDate, old.endDate).ok) return { ...base, startDate: old.startDate, endDate: old.endDate };
    }
  }
  return base;
}

/** Parses stored completion data: v2 `{ completed: { id: date } }` or v1 `{ completed: [id] }`. */
export function parseCompletion(stored: unknown, known: ReadonlySet<string>): Map<string, string> {
  const out = new Map<string, string>();
  if (!isObject(stored)) return out;
  const c = stored.completed;
  if (Array.isArray(c)) {
    for (const id of c) if (typeof id === 'string' && known.has(id)) out.set(id, '');
  } else if (isObject(c)) {
    for (const [id, at] of Object.entries(c)) {
      if (known.has(id)) out.set(id, typeof at === 'string' && toDayNumber(at) !== null ? at : '');
    }
  }
  return out;
}

export function serializeCompletion(map: Map<string, string>) {
  return { version: 2, completed: Object.fromEntries(map) };
}
