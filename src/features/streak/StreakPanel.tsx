import { useEffect, useRef, useState } from 'react';
import { formatLong, fromDayNumber, toDayNumber } from '../../lib/dates';
import { STREAK_MILESTONES, nextMilestone, streakMessage } from '../../lib/streak';
import { useLearningPlan } from '../plan/LearningPlanContext';

const WEEKS = 20;
const DAY_LETTERS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
const monthFmt = new Intl.DateTimeFormat(undefined, { month: 'short', timeZone: 'UTC' });
const longFmt = new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' });

/** Monday-based index (0 = Monday … 6 = Sunday) for a UTC day number. */
function mondayIndex(day: number): number {
  return (((day + 3) % 7) + 7) % 7; // 1970-01-01 was a Thursday (index 3)
}

function level(count: number): number {
  if (count <= 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  if (count <= 5) return 3;
  return 4;
}

export function Flame({ state, size = 28 }: { state: 'active' | 'risk' | 'off'; size?: number }) {
  return (
    <svg className={`flame flame--${state}`} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        className="flame__outer"
        d="M12 2c.6 3.1-1 4.9-2.6 6.6C7.8 10.3 6 12.1 6 15a6 6 0 0 0 12 0c0-2.3-1-4.1-2.2-5.6-.4 1.3-1.2 2.2-2.3 2.6.6-3.4-.3-7.3-1.5-10Z"
      />
      <path className="flame__inner" d="M12 13c.3 1.5-.6 2.3-1.2 3-.4.5-.8 1-.8 1.8a2 2 0 0 0 4 0c0-1.3-.8-2.1-1.3-2.7-.3.5-.6.8-1 .9.2-1-.1-2.2.3-3Z" />
    </svg>
  );
}

/** Compact streak indicator for the header. */
export function StreakBadge() {
  const { streak } = useLearningPlan();
  const state = streak.activeToday ? 'active' : streak.atRisk ? 'risk' : 'off';
  return (
    <a
      href="#/planner"
      className={`streak-badge streak-badge--${state}`}
      title={
        streak.activeToday
          ? `${streak.current}-day streak. Today counts!`
          : streak.atRisk
            ? `${streak.current}-day streak. Complete a task today to keep it.`
            : 'No active streak. Complete a task to start one.'
      }
      aria-label={`Learning streak: ${streak.current} day${streak.current === 1 ? '' : 's'}${
        streak.activeToday ? ', today done' : streak.atRisk ? ', complete a task today to keep it' : ''
      }. Open planner.`}
    >
      <Flame state={state} size={18} />
      <span className="streak-badge__count">{streak.current}</span>
    </a>
  );
}

/** Full streak card: current/best streak, today, this week and a contribution calendar. */
export function StreakPanel() {
  const { streak, today } = useLearningPlan();
  const todayN = toDayNumber(today)!;
  const state = streak.activeToday ? 'active' : streak.atRisk ? 'risk' : 'off';

  // Subtle celebration when a milestone or new record is reached during this visit.
  const previous = useRef(streak.current);
  const [celebrate, setCelebrate] = useState(false);
  useEffect(() => {
    const before = previous.current;
    previous.current = streak.current;
    if (streak.current > before && (STREAK_MILESTONES.includes(streak.current) || streak.current > streak.previousLongest)) {
      setCelebrate(true);
      const t = window.setTimeout(() => setCelebrate(false), 1600);
      return () => window.clearTimeout(t);
    }
  }, [streak.current, streak.previousLongest]);

  // Current week (Mon–Sun).
  const weekStart = todayN - mondayIndex(todayN);
  const week = Array.from({ length: 7 }, (_, i) => weekStart + i);

  // Heatmap: WEEKS columns ending with the current week.
  const gridStart = weekStart - (WEEKS - 1) * 7;
  const columns = Array.from({ length: WEEKS }, (_, w) => Array.from({ length: 7 }, (_, d) => gridStart + w * 7 + d));
  // Label the first column, then every column that contains the 1st of a month.
  const monthLabels = columns.map((col, i) => {
    const ref = i === 0 ? col[0] : col.find((d) => fromDayNumber(d).endsWith('-01'));
    return ref === undefined ? '' : monthFmt.format(new Date(ref * 86_400_000));
  });

  const next = nextMilestone(streak.current);
  const isRecord = streak.current > 1 && streak.current > streak.previousLongest && streak.current >= streak.best;

  return (
    <section className={`card panel streak${celebrate ? ' is-celebrating' : ''}`} aria-labelledby="streak-title" id="streak">
      <header className="panel__head">
        <h3 id="streak-title" className="panel__title">
          Learning streak
        </h3>
        {isRecord && <span className="pill pill--warning">New record</span>}
      </header>

      <div className="streak__hero">
        <span className="streak__flame">
          <Flame state={state} size={52} />
        </span>
        <div>
          <p className="streak__count">
            <strong>{streak.current}</strong> day{streak.current === 1 ? '' : 's'}
          </p>
          <p className="streak__sub">
            Best {streak.best} · {streak.totalActiveDays} active day{streak.totalActiveDays === 1 ? '' : 's'}
          </p>
        </div>
      </div>

      <p className={`streak__today streak__today--${state}`} role="status">
        {streak.activeToday
          ? '✓ Today counts: you completed a task.'
          : streak.atRisk
            ? 'Not yet today: complete one task to keep your streak.'
            : 'Not yet today: complete one task to start a streak.'}
      </p>
      <p className="streak__message">{streakMessage(streak, streak.best)}</p>
      {next && streak.current > 0 && (
        <div className="streak__milestone" aria-label={`${streak.current} of ${next} days to the next milestone`}>
          <div className="progress progress--sm progress--warm">
            <div className="progress__fill" style={{ width: `${(streak.current / next) * 100}%` }} />
          </div>
          <span>Next milestone: {next} days</span>
        </div>
      )}

      <div className="streak__week" role="list" aria-label="This week">
        {week.map((d, i) => {
          const date = fromDayNumber(d);
          const count = streak.activity.get(date) ?? 0;
          const cls = d > todayN ? 'is-future' : count > 0 ? 'is-active' : 'is-missed';
          return (
            <div
              key={d}
              role="listitem"
              className={`streak__weekday ${cls}${d === todayN ? ' is-today' : ''}`}
              aria-label={`${longFmt.format(new Date(d * 86_400_000))}: ${
                d > todayN ? 'upcoming' : count > 0 ? `${count} task${count === 1 ? '' : 's'} completed` : 'no activity'
              }`}
            >
              <span className="streak__dot">{count > 0 ? '✓' : ''}</span>
              <span className="streak__letter">{DAY_LETTERS[i]}</span>
            </div>
          );
        })}
      </div>

      <div className="heatmap" aria-label={`Activity over the last ${WEEKS} weeks`}>
        <div className="heatmap__months" aria-hidden="true">
          {monthLabels.map((m, i) => (
            <span key={i}>{m}</span>
          ))}
        </div>
        <div className="heatmap__grid" role="grid" aria-readonly="true">
          {columns.map((col, w) => (
            <div key={w} className="heatmap__col" role="row">
              {col.map((d) => {
                const date = fromDayNumber(d);
                const count = streak.activity.get(date) ?? 0;
                const future = d > todayN;
                return (
                  <span
                    key={d}
                    role="gridcell"
                    className={`heatmap__cell heatmap__cell--${future ? 'future' : level(count)}${d === todayN ? ' is-today' : ''}`}
                    title={future ? '' : `${formatLong(date)}: ${count} task${count === 1 ? '' : 's'} completed`}
                    aria-label={future ? undefined : `${formatLong(date)}: ${count} completed`}
                  />
                );
              })}
            </div>
          ))}
        </div>
        <div className="heatmap__legend" aria-hidden="true">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((l) => (
            <span key={l} className={`heatmap__cell heatmap__cell--${l}`} />
          ))}
          <span>More</span>
        </div>
      </div>
      <p className="streak__rule">
        A day counts when you complete at least one learning task (any track) on that date. Opening the dashboard or
        reading a topic doesn&rsquo;t count.
      </p>
    </section>
  );
}
