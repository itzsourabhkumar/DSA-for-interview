import { useMemo, useState } from 'react';
import { ProgressBar } from '../../components/ProgressBar';
import { diffDays, formatLong, formatWithWeekday, fromDayNumber, toDayNumber } from '../../lib/dates';
import type { DayPlan } from '../../lib/scheduler';
import { StreakPanel } from '../streak/StreakPanel';
import {
  TASK_BY_ID,
  TRACK_HASH,
  TRACK_LABEL,
  TRACK_SHORT,
  TRACKS,
  formatMinutes,
  type CatalogTask,
  type TrackId,
} from './catalog';
import { useLearningPlan } from './LearningPlanContext';
import { PlanChangeDialog } from './PlanChangeDialog';
import { weeklyAvailability, withCatchUp } from './planModel';
import { ScheduleControls } from './ScheduleControls';

const UPCOMING_DAYS = 7;
const OVERDUE_PREVIEW = 8;

const weekdayFmt = new Intl.DateTimeFormat(undefined, { weekday: 'short', timeZone: 'UTC' });
const dayFmt = new Intl.DateTimeFormat(undefined, { day: 'numeric', timeZone: 'UTC' });
const monthFmt = new Intl.DateTimeFormat(undefined, { month: 'short', timeZone: 'UTC' });

function addDays(iso: string, days: number): string {
  const d = toDayNumber(iso);
  return d === null ? iso : fromDayNumber(d + days);
}

function utc(iso: string): Date {
  return new Date((toDayNumber(iso) ?? 0) * 86_400_000);
}

function clampToPlan(date: string, start: string, end: string): string {
  if (date < start) return start;
  if (date > end) return end;
  return date;
}

interface SessionRow {
  task: CatalogTask;
  minutes: number;
  part: number;
  parts: number;
}

export function DailyPlanner() {
  const plan = useLearningPlan();
  const { startDate, endDate, today, schedule, tracks, settings, changeContext } = plan;
  const [selected, setSelected] = useState(() => clampToPlan(today, startDate, endDate));
  const [showAllOverdue, setShowAllOverdue] = useState(false);
  const [catchUp, setCatchUp] = useState<ReturnType<typeof withCatchUp> | null>(null);

  const isDone = (id: string) => {
    const t = TASK_BY_ID.get(id);
    return !!t && tracks[t.track].completed.has(id);
  };
  const toggle = (id: string) => {
    const t = TASK_BY_ID.get(id);
    if (t) tracks[t.track].toggle(id);
  };

  /** Study time available on a date (from settings, even if nothing is scheduled). */
  const availableOn = (date: string) => weeklyAvailability(settings.availability)[utc(date).getUTCDay()];
  const dayOf = (date: string): DayPlan =>
    schedule.days.get(date) ?? { date, available: availableOn(date), planned: 0, byTrack: {}, sessions: [] };

  const sessionsOn = (date: string, track?: TrackId): SessionRow[] =>
    dayOf(date)
      .sessions.filter((s) => !track || s.track === track)
      .map((s) => ({ task: TASK_BY_ID.get(s.taskId)!, minutes: s.minutes, part: s.part, parts: s.parts }))
      .filter((s) => s.task);

  const overdue = useMemo(() => {
    const list: { task: CatalogTask; date: string }[] = [];
    for (const [id, s] of schedule.tasks) {
      const task = TASK_BY_ID.get(id);
      if (task && s.date < today && !tracks[task.track].completed.has(id)) list.push({ task, date: s.date });
    }
    return list.sort((a, b) => a.date.localeCompare(b.date) || a.task.order - b.task.order);
  }, [schedule, tracks, today]);

  const upcomingStart = today < startDate ? startDate : addDays(today, 1);
  const upcomingDays = Array.from({ length: UPCOMING_DAYS }, (_, i) => addDays(upcomingStart, i));

  const todayDay = dayOf(today);
  const todaySessions = sessionsOn(today);
  const todayDone = todaySessions.filter((s) => isDone(s.task.id)).length;

  const strip = Array.from({ length: 7 }, (_, i) => addDays(selected, i - 3));
  const selectedDay = dayOf(selected);
  const inPlan = selected >= startDate && selected <= endDate;
  const free = Math.max(0, selectedDay.available - selectedDay.planned);
  const over = selectedDay.planned - selectedDay.available;
  const weekday = utc(selected).getUTCDay();
  const isWeekend = weekday === 0 || weekday === 6;

  return (
    <div className="dsa">
      <section className="card overview" aria-labelledby="planner-title">
        <div className="overview__head">
          <div>
            <p className="eyebrow">Daily planner</p>
            <h2 id="planner-title" className="overview__title">
              Three tracks, one realistic timeline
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
              <span className="pill pill--muted">Priority: DSA → Python → System Design</span>
            </p>
          </div>
        </div>

        <div className="track-cards">
          {TRACKS.map((t) => {
            const p = tracks[t];
            const done = p.completed.size;
            const pct = Math.round((done / Math.max(p.total, 1)) * 100);
            const beyond = schedule.tracks[t]?.beyondEnd ?? 0;
            return (
              <a key={t} className={`track-card track-card--${t}`} href={TRACK_HASH[t]}>
                <span className="track-card__label">
                  <span className={`tag tag--${t}`}>{TRACK_SHORT[t]}</span> {TRACK_LABEL[t]} · {settings.shares[t]}%
                </span>
                <span className="track-card__value">
                  {pct}% <small>complete</small>
                </span>
                <ProgressBar value={done} max={p.total} label={`${TRACK_LABEL[t]} progress`} />
                <span className="track-card__meta">
                  {done} done · {p.total - done} pending
                  {beyond > 0 && <span className="text-warning"> · {beyond} after end date</span>}
                </span>
              </a>
            );
          })}
          <div className="track-card">
            <span className="track-card__label">Today</span>
            <span className="track-card__value">
              {todayDone}/{todaySessions.length} <small>sessions done</small>
            </span>
            <ProgressBar value={todayDone} max={Math.max(todaySessions.length, 1)} label="Today's progress" tone="success" />
            <span className="track-card__meta">
              {formatMinutes(todayDay.planned)} planned of {formatMinutes(todayDay.available)} available
            </span>
          </div>
          <div className={`track-card${overdue.length ? ' track-card--warning' : ''}`}>
            <span className="track-card__label">Overdue</span>
            <span className="track-card__value">
              {overdue.length} <small>task{overdue.length === 1 ? '' : 's'}</small>
            </span>
            {overdue.length > 0 ? (
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => setCatchUp(withCatchUp(settings, changeContext()))}
              >
                Catch up from today…
              </button>
            ) : (
              <span className="track-card__meta">All caught up.</span>
            )}
          </div>
        </div>
      </section>

      <div className="dsa-layout">
        <aside className="dsa-layout__aside" aria-label="Planner tools">
          <StreakPanel />
          <ScheduleControls />

          <section className="card panel" aria-labelledby="upcoming-title">
            <header className="panel__head">
              <div>
                <h3 id="upcoming-title" className="panel__title">
                  Upcoming
                </h3>
                <p className="panel__subtitle">Pending study time for the next {UPCOMING_DAYS} days</p>
              </div>
            </header>
            <ol className="upcoming">
              {upcomingDays.map((date) => {
                const pending = sessionsOn(date).filter((s) => !isDone(s.task.id));
                const byTrack = TRACKS.map((t) => ({
                  t,
                  m: pending.filter((s) => s.task.track === t).reduce((a, s) => a + s.minutes, 0),
                })).filter((x) => x.m > 0);
                return (
                  <li key={date}>
                    <button type="button" className="upcoming__day" onClick={() => setSelected(date)}>
                      <span className="upcoming__date">{formatWithWeekday(date)}</span>
                      <span className="upcoming__counts">
                        {byTrack.length === 0 ? (
                          <span className="muted">{date > endDate ? 'After plan' : 'Free'}</span>
                        ) : (
                          byTrack.map(({ t, m }) => (
                            <span key={t} className={`tag tag--${t}`} title={`${TRACK_LABEL[t]}: ${formatMinutes(m)}`}>
                              {TRACK_SHORT[t]} {m}m
                            </span>
                          ))
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>

          <section className="card panel" aria-labelledby="overdue-title">
            <header className="panel__head">
              <div>
                <h3 id="overdue-title" className="panel__title">
                  Overdue
                </h3>
                <p className="panel__subtitle">Oldest first, across all tracks</p>
              </div>
              {overdue.length > 0 && <span className="pill pill--warning">{overdue.length}</span>}
            </header>
            {overdue.length === 0 ? (
              <p className="today__empty">Nothing overdue. Nice and steady.</p>
            ) : (
              <>
                <ul className="today__list">
                  {(showAllOverdue ? overdue : overdue.slice(0, OVERDUE_PREVIEW)).map(({ task, date }) => (
                    <li key={task.id}>
                      <label className="check-row">
                        <input type="checkbox" checked={false} onChange={() => toggle(task.id)} />
                        <span className="check-row__text">
                          <span className="check-row__title">{task.title}</span>
                          <span className="check-row__meta">
                            <span className={`tag tag--${task.track}`}>{TRACK_SHORT[task.track]}</span> due{' '}
                            {formatLong(date)} · {formatMinutes(task.minutes)}
                          </span>
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
                {overdue.length > OVERDUE_PREVIEW && (
                  <button type="button" className="btn btn--ghost btn--sm" onClick={() => setShowAllOverdue((v) => !v)}>
                    {showAllOverdue ? 'Show fewer' : `Show all ${overdue.length}`}
                  </button>
                )}
              </>
            )}
          </section>
        </aside>

        <section className="dsa-layout__main" aria-labelledby="day-title">
          <div className="card day-nav">
            <div className="day-nav__controls">
              <button type="button" className="btn btn--secondary btn--sm" onClick={() => setSelected(addDays(selected, -7))}>
                ‹ Week
              </button>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => setSelected(today)}
                disabled={selected === today}
              >
                Today
              </button>
              <button type="button" className="btn btn--secondary btn--sm" onClick={() => setSelected(addDays(selected, 7))}>
                Week ›
              </button>
              <label className="day-nav__jump">
                <span className="visually-hidden">Jump to date</span>
                <input
                  type="date"
                  value={selected}
                  onChange={(e) => toDayNumber(e.target.value) !== null && setSelected(e.target.value)}
                />
              </label>
            </div>
            <div className="week-strip" role="group" aria-label="Choose a day">
              {strip.map((date) => {
                const day = dayOf(date);
                const sessions = sessionsOn(date);
                const done = sessions.filter((s) => isDone(s.task.id)).length;
                const outside = date < startDate || date > endDate;
                const classes = [
                  'week-strip__day',
                  date === selected && 'is-selected',
                  date === today && 'is-today',
                  outside && 'is-outside',
                  sessions.length > 0 && done === sessions.length && 'is-complete',
                  day.planned > day.available && 'is-over',
                ]
                  .filter(Boolean)
                  .join(' ');
                return (
                  <button
                    key={date}
                    type="button"
                    className={classes}
                    aria-pressed={date === selected}
                    aria-label={`${formatWithWeekday(date)}: ${formatMinutes(day.planned)} planned, ${done} of ${sessions.length} sessions done`}
                    onClick={() => setSelected(date)}
                  >
                    <span className="week-strip__weekday">{weekdayFmt.format(utc(date))}</span>
                    <span className="week-strip__date">{dayFmt.format(utc(date))}</span>
                    <span className="week-strip__month">{monthFmt.format(utc(date))}</span>
                    <span className="week-strip__dots" aria-hidden="true">
                      {day.planned === 0 ? '·' : `${Math.round(day.planned)}m`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <header className="day-head">
            <div>
              <h3 id="day-title" className="phase__title">
                {formatWithWeekday(selected)}
              </h3>
              <p className="phase__desc">
                {inPlan
                  ? `Day ${diffDays(startDate, selected) + 1} of the plan${selected === today ? ' · today' : ''}${
                      isWeekend ? ' · weekend: longer sessions' : ''
                    }`
                  : 'Outside the plan dates'}
              </p>
            </div>
            <div className="day-load" aria-label="Workload for this day">
              <div className="day-load__bar" aria-hidden="true">
                {TRACKS.map((t) => (
                  <span
                    key={t}
                    className={`day-load__seg day-load__seg--${t}`}
                    style={{ width: `${((selectedDay.byTrack[t] ?? 0) / Math.max(selectedDay.available, selectedDay.planned, 1)) * 100}%` }}
                  />
                ))}
              </div>
              <p className="day-load__text">
                <strong>{formatMinutes(selectedDay.planned)}</strong> planned of {formatMinutes(selectedDay.available)}{' '}
                available
                {over > 0 ? (
                  <span className="text-danger"> · over by {formatMinutes(over)}</span>
                ) : (
                  free > 0 && <span className="muted"> · {formatMinutes(free)} for revision &amp; catch-up</span>
                )}
              </p>
            </div>
          </header>

          <div className="day-columns day-columns--3">
            {TRACKS.map((t) => (
              <DayColumn
                key={t}
                track={t}
                rows={sessionsOn(selected, t)}
                isDone={isDone}
                onToggle={toggle}
                emptyText={
                  !inPlan
                    ? 'Outside the plan dates.'
                    : selectedDay.available === 0
                      ? 'No study time on this day.'
                      : `No ${TRACK_LABEL[t]} session today.`
                }
              />
            ))}
          </div>
        </section>
      </div>

      {catchUp && (
        <PlanChangeDialog
          title="Catch up from today?"
          next={catchUp}
          confirmLabel="Yes, reschedule overdue work"
          onClose={() => setCatchUp(null)}
          description={
            <p>
              {overdue.length} overdue task{overdue.length === 1 ? '' : 's'} will be rescheduled in order starting{' '}
              <strong>{formatLong(today < startDate ? startDate : today)}</strong>, and later tasks move with them
              within your daily study time. Completed tasks keep their dates. If you choose No, nothing changes.
            </p>
          }
        />
      )}
    </div>
  );
}

interface DayColumnProps {
  track: TrackId;
  rows: SessionRow[];
  isDone: (id: string) => boolean;
  onToggle: (id: string) => void;
  emptyText: string;
}

function DayColumn({ track, rows, isDone, onToggle, emptyText }: DayColumnProps) {
  const done = rows.filter((r) => isDone(r.task.id)).length;
  const minutes = rows.reduce((s, r) => s + r.minutes, 0);
  return (
    <section className={`card panel day-column day-column--${track}`} aria-label={TRACK_LABEL[track]}>
      <header className="panel__head">
        <h4 className="panel__title">
          <span className={`tag tag--${track}`}>{TRACK_SHORT[track]}</span> {TRACK_LABEL[track]}
        </h4>
        {rows.length > 0 && (
          <span className="pill pill--brand">
            {done}/{rows.length} · {formatMinutes(minutes)}
          </span>
        )}
      </header>
      {rows.length === 0 ? (
        <p className="today__empty">{emptyText}</p>
      ) : (
        <ul className="today__list">
          {rows.map(({ task, minutes: m, part, parts }) => {
            const checked = isDone(task.id);
            return (
              <li key={`${task.id}-${part}`}>
                <label className={`check-row${checked ? ' is-done' : ''}`}>
                  <input type="checkbox" checked={checked} onChange={() => onToggle(task.id)} />
                  <span className="check-row__text">
                    <span className="check-row__title">{task.title}</span>
                    <span className="check-row__meta">
                      {formatMinutes(m)}
                      {parts > 1 && ` · session ${part}/${parts}`} · {task.context}
                    </span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
