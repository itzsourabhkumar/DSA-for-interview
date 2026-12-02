import type { ReactNode } from 'react';
import { diffDays, formatLong, formatWithWeekday } from '../../lib/dates';
import { TRACK_LABEL, formatMinutes, type CatalogTask, type TrackId } from './catalog';
import { useTrackView } from './useTrackView';

interface TrackTodayPanelProps {
  track: TrackId;
  onShowOverdue: () => void;
  /** Optional extra content per task (e.g. a difficulty badge or "Open" link). */
  renderExtra?: (task: CatalogTask) => ReactNode;
}

/** "Today" card for one track: today's study sessions with checkboxes and time totals. */
export function TrackTodayPanel({ track, onShowOverdue, renderExtra }: TrackTodayPanelProps) {
  const view = useTrackView(track);
  const { today, startDate, endDate, todaySessions, otherTracksToday, overdueCount, nextPending, progress, entry } = view;
  const beforeStart = diffDays(startDate, today) < 0;
  const afterEnd = diffDays(today, endDate) < 0;
  const minutesToday = todaySessions.reduce((s, x) => s + x.minutes, 0);
  const doneToday = todaySessions.filter((s) => progress.completed.has(s.task.id)).length;
  const label = TRACK_LABEL[track];

  const nextUp = nextPending && (
    <p className="today__next">
      <span className="muted">Next up:</span> <strong>{nextPending.title}</strong>
      {entry(nextPending.id) && <span className="muted"> · {formatLong(entry(nextPending.id)!.start)}</span>}
    </p>
  );

  let body: ReactNode;
  if (todaySessions.length > 0) {
    body = (
      <>
        <ul className="today__list">
          {todaySessions.map(({ task, minutes, part, parts }) => {
            const done = progress.completed.has(task.id);
            return (
              <li key={`${task.id}-${part}`}>
                <label className={`check-row${done ? ' is-done' : ''}`}>
                  <input type="checkbox" checked={done} onChange={() => progress.toggle(task.id)} />
                  <span className="check-row__text">
                    <span className="check-row__title">{task.title}</span>
                    <span className="check-row__meta">
                      {formatMinutes(minutes)}
                      {parts > 1 && ` · session ${part} of ${parts}`} · {task.context}
                    </span>
                  </span>
                </label>
                {renderExtra?.(task)}
              </li>
            );
          })}
        </ul>
        {doneToday === todaySessions.length && (
          <p className="today__done" role="status">
            ✓ Today&rsquo;s {label} work is done. Nice work!
          </p>
        )}
      </>
    );
  } else if (beforeStart) {
    body = (
      <div className="today__empty">
        <p>
          Your plan starts on <strong>{formatLong(startDate)}</strong>.
        </p>
        {nextUp}
      </div>
    );
  } else if (afterEnd && !nextPending) {
    body = <p className="today__empty">Every {label} task is done. 🎉</p>;
  } else {
    body = (
      <div className="today__empty">
        <p>No {label} session is planned today.</p>
        {nextUp}
      </div>
    );
  }

  return (
    <section className="card panel today" aria-labelledby={`${track}-today-title`}>
      <header className="panel__head">
        <div>
          <h3 id={`${track}-today-title`} className="panel__title">
            Today&rsquo;s {label}
          </h3>
          <p className="panel__subtitle">
            {formatWithWeekday(today)}
            {minutesToday > 0 && ` · ${formatMinutes(minutesToday)} planned`}
          </p>
        </div>
        {todaySessions.length > 0 && (
          <span className="pill pill--brand">
            {doneToday}/{todaySessions.length}
          </span>
        )}
      </header>

      {body}

      {otherTracksToday.length > 0 && (
        <div className="callout callout--info">
          <span>
            Also today:{' '}
            {otherTracksToday.map((o, i) => (
              <span key={o.track}>
                {i > 0 && ', '}
                <strong>{formatMinutes(o.minutes)}</strong> {TRACK_LABEL[o.track]}
              </span>
            ))}
            .
          </span>
          <a className="btn btn--link" href="#/planner">
            Open planner
          </a>
        </div>
      )}

      {overdueCount > 0 && (
        <div className="callout callout--warning">
          <span>
            <strong>{overdueCount}</strong> {label} task{overdueCount === 1 ? ' is' : 's are'} overdue.
          </span>
          <button type="button" className="btn btn--link" onClick={onShowOverdue}>
            Show overdue
          </button>
        </div>
      )}
    </section>
  );
}
