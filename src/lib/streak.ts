/**
 * Daily learning streaks.
 *
 * A day is "active" when at least one learning task was completed on that local
 * calendar date. Several completions on one day still count as a single day.
 * All arithmetic uses UTC day numbers derived from ISO dates, so month and year
 * boundaries (and DST changes) cannot break the count.
 */
import { fromDayNumber, toDayNumber } from './dates';

export interface StreakStats {
  /** Consecutive active days ending today, or yesterday if today is not active yet. */
  current: number;
  longest: number;
  /** Last day of the longest run (ISO), if any. */
  longestEnd: string | null;
  /** Longest run before the current one (used to detect a new personal record). */
  previousLongest: number;
  activeToday: boolean;
  /** True when the streak is alive but needs a completion today to continue. */
  atRisk: boolean;
  /** Active days (ISO) → number of completions that day. */
  activity: Map<string, number>;
  totalActiveDays: number;
}

export const STREAK_MILESTONES = [3, 7, 14, 21, 30, 50, 75, 100, 150, 200, 365];

/** Builds per-day completion counts from completion dates (ISO strings). */
export function activityFromDates(dates: Iterable<string>): Map<string, number> {
  const activity = new Map<string, number>();
  for (const date of dates) {
    if (toDayNumber(date) === null) continue;
    activity.set(date, (activity.get(date) ?? 0) + 1);
  }
  return activity;
}

export function computeStreak(activity: Map<string, number>, today: string): StreakStats {
  const todayN = toDayNumber(today);
  const days = [...activity.keys()]
    .map((d) => toDayNumber(d))
    .filter((d): d is number => d !== null && (todayN === null || d <= todayN))
    .sort((a, b) => a - b);
  const set = new Set(days);

  // Longest run.
  let longest = 0;
  let longestEnd: number | null = null;
  let run = 0;
  for (let i = 0; i < days.length; i++) {
    run = i > 0 && days[i] === days[i - 1] + 1 ? run + 1 : 1;
    if (run >= longest) {
      longest = run;
      longestEnd = days[i];
    }
  }

  // Current run, ending today or (if today is still open) yesterday.
  let current = 0;
  const activeToday = todayN !== null && set.has(todayN);
  let currentStart = Infinity;
  if (todayN !== null) {
    let cursor = activeToday ? todayN : todayN - 1;
    while (set.has(cursor)) {
      current++;
      currentStart = cursor;
      cursor--;
    }
  }

  // Longest run that ended before the current run started.
  let previousLongest = 0;
  run = 0;
  for (let i = 0; i < days.length && days[i] < currentStart; i++) {
    run = i > 0 && days[i] === days[i - 1] + 1 ? run + 1 : 1;
    previousLongest = Math.max(previousLongest, run);
  }

  return {
    current,
    longest,
    longestEnd: longestEnd === null ? null : fromDayNumber(longestEnd),
    previousLongest,
    activeToday,
    atRisk: !activeToday && current > 0,
    activity,
    totalActiveDays: days.length,
  };
}

/** The next milestone above `streak`, or null past the last one. */
export function nextMilestone(streak: number): number | null {
  return STREAK_MILESTONES.find((m) => m > streak) ?? null;
}

/** `best` is the best streak ever recorded (may exceed what the current data shows). */
export function streakMessage(stats: StreakStats, best: number): string {
  if (stats.current === 0) return 'Complete one task today to start a new streak.';
  if (stats.atRisk) {
    return `Your ${stats.current}-day streak is waiting. Finish one task today to keep it alive.`;
  }
  if (stats.current > 1 && stats.current > stats.previousLongest && stats.current >= best) {
    return `New personal record: ${stats.current} days in a row!`;
  }
  if (STREAK_MILESTONES.includes(stats.current)) return `${stats.current}-day milestone reached. Keep going!`;
  const next = nextMilestone(stats.current);
  return next
    ? `${stats.current} day${stats.current === 1 ? '' : 's'} and counting. ${next - stats.current} more to reach ${next}.`
    : `${stats.current} days and counting. Incredible consistency!`;
}
