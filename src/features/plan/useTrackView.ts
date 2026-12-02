import { useCallback, useMemo } from 'react';
import type { ScheduledTask } from '../../lib/scheduler';
import { getItemStatus } from '../../lib/status';
import { TASKS_BY_TRACK, TRACKS, type CatalogTask, type TrackId } from './catalog';
import { useLearningPlan } from './LearningPlanContext';

export interface TodaySession {
  task: CatalogTask;
  minutes: number;
  part: number;
  parts: number;
}

/** Everything a track tab needs from the shared plan: schedule, status, today, overdue. */
export function useTrackView(track: TrackId) {
  const plan = useLearningPlan();
  const { schedule, today } = plan;
  const progress = plan.tracks[track];
  const { completed } = progress;
  const tasks = TASKS_BY_TRACK[track];

  const entry = useCallback((id: string): ScheduledTask | undefined => schedule.tasks.get(id), [schedule]);
  const statusOf = useCallback(
    (id: string) => getItemStatus(completed.has(id), schedule.tasks.get(id), today),
    [completed, schedule, today],
  );

  const todaySessions = useMemo<TodaySession[]>(() => {
    const day = schedule.days.get(today);
    if (!day) return [];
    return day.sessions
      .filter((s) => s.track === track)
      .map((s) => ({ task: tasks.find((t) => t.id === s.taskId)!, minutes: s.minutes, part: s.part, parts: s.parts }))
      .filter((s) => s.task);
  }, [schedule, today, track, tasks]);

  const otherTracksToday = useMemo(() => {
    const day = schedule.days.get(today);
    return TRACKS.filter((t) => t !== track)
      .map((t) => ({ track: t, minutes: day?.byTrack[t] ?? 0 }))
      .filter((x) => x.minutes > 0);
  }, [schedule, today, track]);

  const overdueCount = useMemo(() => tasks.filter((t) => statusOf(t.id) === 'overdue').length, [tasks, statusOf]);
  const nextPending = useMemo(() => tasks.find((t) => !completed.has(t.id)), [tasks, completed]);
  const summary = schedule.tracks[track];
  const fitCount = useMemo(() => tasks.filter((t) => !schedule.tasks.get(t.id)?.beyondEnd).length, [tasks, schedule]);

  return {
    ...plan,
    track,
    progress,
    tasks,
    entry,
    statusOf,
    todaySessions,
    otherTracksToday,
    overdueCount,
    nextPending,
    summary,
    fitCount,
  };
}

/** Start/end dates spanned by a group of tasks. */
export function groupRange(ids: string[], entry: (id: string) => ScheduledTask | undefined) {
  let first: string | undefined;
  let last: string | undefined;
  let anchored = false;
  let beyond = false;
  for (const id of ids) {
    const e = entry(id);
    if (!e) continue;
    if (!first || e.start < first) first = e.start;
    if (!last || e.date > last) last = e.date;
    if (e.beyondEnd) beyond = true;
  }
  const head = ids[0] ? entry(ids[0]) : undefined;
  if (head?.anchored) anchored = true;
  return { first, last, anchored, beyondAll: beyond && !!head?.beyondEnd };
}
