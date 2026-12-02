import type { ReactNode } from 'react';
import { ProgressBar } from '../../components/ProgressBar';
import { diffDays, formatLong } from '../../lib/dates';
import { TRACK_LABEL, formatHours, type TrackId } from './catalog';
import { weeklyMinutes } from './planModel';
import { useTrackView } from './useTrackView';

export interface OverviewStat {
  label: string;
  value: ReactNode;
  tone?: 'success' | 'warning' | 'brand';
}

interface TrackOverviewProps {
  track: TrackId;
  eyebrow: string;
  title: string;
  link?: { href: string; label: string };
  stats: OverviewStat[];
  /** "Step 3: Arrays" etc.; null when everything is done. */
  current: ReactNode | null;
  currentLabel: string;
  doneMessage: string;
  note?: ReactNode;
}

function timeline(start: string, end: string, today: string): string {
  const sinceStart = diffDays(start, today);
  if (sinceStart < 0) return `Starts in ${-sinceStart} day${sinceStart === -1 ? '' : 's'}`;
  if (diffDays(today, end) < 0) return 'Plan period has ended';
  return `Day ${sinceStart + 1} of ${diffDays(start, end) + 1}`;
}

/** Header card shared by the DSA, Python and System Design tabs. */
export function TrackOverview({ track, eyebrow, title, link, stats, current, currentLabel, doneMessage, note }: TrackOverviewProps) {
  const { startDate, endDate, today, progress, summary, fitCount, tasks, settings } = useTrackView(track);
  const done = progress.completed.size;
  const total = progress.total;
  const priority = ['dsa', 'python', 'sd'].indexOf(track) + 1;
  const weekly = weeklyMinutes(settings.availability) * (1 - settings.bufferPct / 100) * (settings.shares[track] / 100);
  const beyond = summary?.beyondEnd ?? 0;

  return (
    <section className={`card overview overview--${track}`} aria-labelledby={`${track}-overview-title`}>
      <div className="overview__head">
        <div>
          <p className="eyebrow">
            {eyebrow} · Priority {priority} · {settings.shares[track]}% of study time
          </p>
          <h2 id={`${track}-overview-title`} className="overview__title">
            {title}
          </h2>
          <p className="overview__dates">
            <span>
              <span className="muted">Start</span> <strong>{formatLong(startDate)}</strong>
            </span>
            <span className="overview__arrow" aria-hidden="true">
              →
            </span>
            <span>
              <span className="muted">End</span> <strong>{formatLong(endDate)}</strong>
            </span>
            <span className="pill pill--brand">{timeline(startDate, endDate, today)}</span>
          </p>
        </div>
        {link && (
          <a className="btn btn--ghost btn--sm" href={link.href} target="_blank" rel="noreferrer">
            {link.label} ↗
          </a>
        )}
      </div>

      <dl className="stats">
        {stats.map((s) => (
          <div key={s.label} className={`stat${s.tone ? ` stat--${s.tone}` : ''}`}>
            <dt>{s.label}</dt>
            <dd>{s.value}</dd>
          </div>
        ))}
      </dl>

      <div className="overview__progress">
        <div className="overview__progress-label">
          <span>Overall progress</span>
          <span>
            {done} / {total} · {Math.round((done / Math.max(total, 1)) * 100)}%
          </span>
        </div>
        <ProgressBar value={done} max={total} label={`${TRACK_LABEL[track]} overall progress`} size="lg" />
        <div className="overview__facts">
          <p className="overview__current">
            {current ? (
              <>
                <span className="dot dot--current" aria-hidden="true" />
                {currentLabel}: <strong>{current}</strong>
              </>
            ) : (
              <>
                <span className="dot dot--done" aria-hidden="true" />
                <strong>{doneMessage}</strong>
              </>
            )}
          </p>
          <p className={`overview__fit${beyond > 0 ? ' is-warning' : ''}`}>
            {beyond > 0 ? (
              <>
                <strong>
                  {fitCount} of {tasks.length}
                </strong>{' '}
                tasks fit before {formatLong(endDate)} at ≈ {formatHours(weekly)}/week. The rest are planned until{' '}
                {summary?.finish ? formatLong(summary.finish) : 'later'}.
              </>
            ) : (
              <>
                All {tasks.length} tasks fit · last one due {summary?.finish ? formatLong(summary.finish) : '—'} · ≈{' '}
                {formatHours(weekly)}/week
              </>
            )}
          </p>
        </div>
      </div>
      {note && <p className="overview__note">{note}</p>}
    </section>
  );
}
