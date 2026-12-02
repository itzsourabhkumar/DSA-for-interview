import { createContext, useCallback, useContext, useEffect, useMemo, type ReactNode } from 'react';
import { todayIso } from '../../lib/dates';
import type { ScheduleResult } from '../../lib/scheduler';
import { readJson, usePersistentState } from '../../lib/storage';
import { activityFromDates, computeStreak, type StreakStats } from '../../lib/streak';
import { useToday } from '../../lib/useToday';
import { TASKS_BY_TRACK, TRACK_TOTAL_MINUTES, TRACKS, type TrackId } from './catalog';
import {
  parseCompletion,
  parseSettings,
  scheduleFor,
  serializeCompletion,
  type ChangeContext,
  type PlanSettings,
} from './planModel';

export { DEFAULT_END_DATE, DEFAULT_START_DATE } from './planModel';

// Versioned localStorage keys. Older keys are read for migration and never deleted.
const PLAN_KEY = 'dsa-for-interview:plan:v2';
const PLAN_V1_KEY = 'dsa-for-interview:plan-dates:v1';
const STREAK_KEY = 'dsa-for-interview:streak:v1';
const TRACK_KEYS: Record<TrackId, string> = {
  dsa: 'dsa-for-interview:a2z-progress:v1', // name kept from the first version
  python: 'dsa-for-interview:python-progress:v1',
  sd: 'dsa-for-interview:system-design-progress:v1',
};

const KNOWN_IDS: Record<TrackId, ReadonlySet<string>> = {
  dsa: new Set(TASKS_BY_TRACK.dsa.map((t) => t.id)),
  python: new Set(TASKS_BY_TRACK.python.map((t) => t.id)),
  sd: new Set(TASKS_BY_TRACK.sd.map((t) => t.id)),
};

export interface TrackState {
  id: TrackId;
  completed: Set<string>;
  /** id -> local completion date (ISO), '' when unknown (completed before dates were recorded). */
  completedAt: Map<string, string>;
  total: number;
  totalMinutes: number;
  toggle: (id: string) => void;
  reset: () => void;
}

export interface StreakState extends StreakStats {
  /** Best streak ever recorded, kept even if older completions are later unticked. */
  best: number;
}

export interface LearningPlan {
  settings: PlanSettings;
  startDate: string;
  endDate: string;
  today: string;
  schedule: ScheduleResult;
  tracks: Record<TrackId, TrackState>;
  dsa: TrackState;
  python: TrackState;
  sd: TrackState;
  streak: StreakState;
  /** Inputs needed by the plan-change helpers in planModel.ts. */
  changeContext: () => ChangeContext;
  /** Applies already-confirmed settings. Only confirmation dialogs should call this. */
  commit: (next: PlanSettings) => void;
}

const LearningPlanContext = createContext<LearningPlan | null>(null);

function useTrackProgress(track: TrackId) {
  const [completedAt, setCompletedAt] = usePersistentState<Map<string, string>>(
    TRACK_KEYS[track],
    (stored) => parseCompletion(stored, KNOWN_IDS[track]),
    serializeCompletion,
  );
  const toggle = useCallback(
    (id: string) =>
      setCompletedAt((prev) => {
        const next = new Map(prev);
        if (next.has(id)) next.delete(id);
        else next.set(id, todayIso()); // the user's local calendar date
        return next;
      }),
    [setCompletedAt],
  );
  const reset = useCallback(() => setCompletedAt(new Map()), [setCompletedAt]);
  const completed = useMemo(() => new Set(completedAt.keys()), [completedAt]);

  return useMemo<TrackState>(
    () => ({
      id: track,
      completed,
      completedAt,
      total: KNOWN_IDS[track].size,
      totalMinutes: TRACK_TOTAL_MINUTES[track],
      toggle,
      reset,
    }),
    [track, completed, completedAt, toggle, reset],
  );
}

interface StoredStreak {
  version: 1;
  best: number;
  bestEnd: string | null;
}

/** Frontend-only learning plan: settings, schedule, progress and streaks in localStorage. */
export function LearningPlanProvider({ children }: { children: ReactNode }) {
  const today = useToday();
  const [settings, setSettings] = usePersistentState<PlanSettings>(
    PLAN_KEY,
    (stored) => parseSettings(stored, [readJson(PLAN_V1_KEY), readJson(TRACK_KEYS.dsa)]),
    (value) => value,
  );
  const dsa = useTrackProgress('dsa');
  const python = useTrackProgress('python');
  const sd = useTrackProgress('sd');
  const tracks = useMemo(() => ({ dsa, python, sd }), [dsa, python, sd]);

  const schedule = useMemo(() => scheduleFor(settings), [settings]);

  // ---- Streaks: derived from completion dates across all tracks. -------------------------
  const [storedStreak, setStoredStreak] = usePersistentState<StoredStreak>(
    STREAK_KEY,
    (stored) => {
      const s = (stored ?? {}) as Partial<StoredStreak>;
      return {
        version: 1,
        best: typeof s.best === 'number' && s.best >= 0 ? s.best : 0,
        bestEnd: typeof s.bestEnd === 'string' ? s.bestEnd : null,
      };
    },
    (v) => v,
  );
  const stats = useMemo(() => {
    const dates: string[] = [];
    for (const t of TRACKS) for (const at of tracks[t].completedAt.values()) if (at) dates.push(at);
    return computeStreak(activityFromDates(dates), today);
  }, [tracks, today]);

  useEffect(() => {
    if (stats.longest > storedStreak.best) {
      setStoredStreak({ version: 1, best: stats.longest, bestEnd: stats.longestEnd });
    }
  }, [stats.longest, stats.longestEnd, storedStreak.best, setStoredStreak]);

  const streak = useMemo<StreakState>(
    () => ({ ...stats, best: Math.max(stats.longest, storedStreak.best) }),
    [stats, storedStreak.best],
  );

  // ---- Plan changes. ------------------------------------------------------------------------
  const changeContext = useCallback((): ChangeContext => {
    const completedAt = new Map<string, string>();
    for (const t of TRACKS) for (const [id, at] of tracks[t].completedAt) completedAt.set(id, at);
    return { today: todayIso(), completedAt, current: schedule };
  }, [tracks, schedule]);

  const commit = useCallback((next: PlanSettings) => setSettings(next), [setSettings]);

  const value = useMemo<LearningPlan>(
    () => ({
      settings,
      startDate: settings.startDate,
      endDate: settings.endDate,
      today,
      schedule,
      tracks,
      dsa,
      python,
      sd,
      streak,
      changeContext,
      commit,
    }),
    [settings, today, schedule, tracks, dsa, python, sd, streak, changeContext, commit],
  );

  return <LearningPlanContext.Provider value={value}>{children}</LearningPlanContext.Provider>;
}

export function useLearningPlan(): LearningPlan {
  const ctx = useContext(LearningPlanContext);
  if (!ctx) throw new Error('useLearningPlan must be used inside <LearningPlanProvider>.');
  return ctx;
}
