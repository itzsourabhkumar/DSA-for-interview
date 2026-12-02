import { useEffect, useId, useState, type ReactNode } from 'react';
import { formatLong } from '../../lib/dates';
import { requiredEndDate } from '../../lib/scheduler';
import { TRACK_LABEL, TRACKS, formatHours, type TrackId } from './catalog';
import { useLearningPlan } from './LearningPlanContext';
import { PlanChangeDialog } from './PlanChangeDialog';
import {
  DEFAULT_CORE,
  coreOf,
  sameCore,
  scheduleFor,
  validateCore,
  weeklyMinutes,
  withCoreChange,
  withReset,
  type PlanCore,
  type PlanSettings,
} from './planModel';

interface ScheduleControlsProps {
  /** Extra track-specific actions (e.g. reset progress). */
  actions?: ReactNode;
}

type DialogState = { kind: 'apply' | 'reset' | 'extend'; next: PlanSettings; extendTo?: string } | null;

function describeChanges(from: PlanCore, to: PlanCore): string[] {
  const out: string[] = [];
  if (from.startDate !== to.startDate) out.push(`Start date: ${formatLong(from.startDate)} → ${formatLong(to.startDate)}`);
  if (from.endDate !== to.endDate) out.push(`End date: ${formatLong(from.endDate)} → ${formatLong(to.endDate)}`);
  const av = (a: PlanCore['availability']) =>
    `${formatHours(a.weekday)} weekdays, ${formatHours(a.saturday)} Sat, ${formatHours(a.sunday)} Sun`;
  if (JSON.stringify(from.availability) !== JSON.stringify(to.availability)) {
    out.push(`Study time: ${av(from.availability)} → ${av(to.availability)}`);
  }
  const sh = (s: PlanCore['shares']) => TRACKS.map((t) => `${TRACK_LABEL[t]} ${s[t]}%`).join(' / ');
  if (JSON.stringify(from.shares) !== JSON.stringify(to.shares)) out.push(`Priorities: ${sh(from.shares)} → ${sh(to.shares)}`);
  if (from.bufferPct !== to.bufferPct) out.push(`Revision buffer: ${from.bufferPct}% → ${to.bufferPct}%`);
  return out;
}

/**
 * Plan settings shared by all tracks. Every field is a pending draft: nothing changes
 * until the user reviews the impact and confirms it in a dialog.
 */
export function ScheduleControls({ actions }: ScheduleControlsProps) {
  const { settings, schedule, changeContext, today } = useLearningPlan();
  const [draft, setDraft] = useState<PlanCore>(() => coreOf(settings));
  const [dialog, setDialog] = useState<DialogState>(null);
  const id = useId();

  // Re-sync the form when saved settings change (confirmed change, reset, another tab).
  useEffect(() => setDraft(coreOf(settings)), [settings]);

  const dirty = !sameCore(draft, settings);
  const errors = validateCore(draft);
  const isDefault = sameCore(settings, DEFAULT_CORE) && Object.keys(settings.anchors).length === 0;

  const beyond = TRACKS.reduce((s, t) => s + (schedule.tracks[t]?.beyondEnd ?? 0), 0);
  const required = requiredEndDate(schedule);

  const set = <K extends keyof PlanCore>(key: K, value: PlanCore[K]) => setDraft((d) => ({ ...d, [key]: value }));
  const setAvail = (key: keyof PlanCore['availability'], hours: string) =>
    setDraft((d) => ({ ...d, availability: { ...d.availability, [key]: Math.round(Number(hours) * 60) } }));
  const setShare = (track: TrackId, pct: string) =>
    setDraft((d) => ({ ...d, shares: { ...d.shares, [track]: Number(pct) } }));

  const resumeDate = (core: PlanCore) => (core.startDate > today ? core.startDate : today);

  const closeDialog = (confirmed: boolean) => {
    // "Cancel / No" discards pending edits and keeps the saved plan.
    if (!confirmed) setDraft(coreOf(settings));
    setDialog(null);
  };

  const weekly = weeklyMinutes(draft.availability);
  const usableWeekly = weekly * (1 - draft.bufferPct / 100);
  const shareSum = TRACKS.reduce((s, t) => s + (draft.shares[t] || 0), 0);

  return (
    <section className="card panel plan-settings" aria-labelledby={`${id}-title`}>
      <header className="panel__head">
        <div>
          <h3 id={`${id}-title`} className="panel__title">
            Plan settings
          </h3>
          <p className="panel__subtitle">Shared by all tracks. Changes apply only after you confirm them.</p>
        </div>
      </header>

      <div className="date-fields">
        <div className="field">
          <label htmlFor={`${id}-start`}>Start date</label>
          <input
            id={`${id}-start`}
            type="date"
            value={draft.startDate}
            onChange={(e) => set('startDate', e.target.value)}
            aria-invalid={errors.some((e) => /start|end date must/i.test(e))}
            required
          />
        </div>
        <div className="field">
          <label htmlFor={`${id}-end`}>End date</label>
          <input
            id={`${id}-end`}
            type="date"
            value={draft.endDate}
            min={draft.startDate || undefined}
            onChange={(e) => set('endDate', e.target.value)}
            aria-invalid={errors.some((e) => /end date/i.test(e))}
            required
          />
        </div>
      </div>

      <details className="settings-more">
        <summary>
          Study time &amp; priorities
          <span className="settings-more__summary">
            {formatHours(draft.availability.weekday)} weekdays · {formatHours(draft.availability.saturday)} Sat ·{' '}
            {formatHours(draft.availability.sunday)} Sun
          </span>
        </summary>
        <div className="settings-grid">
          <fieldset>
            <legend>Daily study time (hours)</legend>
            {(
              [
                ['weekday', 'Mon–Fri'],
                ['saturday', 'Saturday'],
                ['sunday', 'Sunday'],
              ] as const
            ).map(([key, label]) => (
              <div className="field field--inline" key={key}>
                <label htmlFor={`${id}-${key}`}>{label}</label>
                <input
                  id={`${id}-${key}`}
                  type="number"
                  min={0}
                  max={16}
                  step={0.25}
                  value={draft.availability[key] / 60}
                  onChange={(e) => setAvail(key, e.target.value)}
                />
              </div>
            ))}
          </fieldset>
          <fieldset>
            <legend>Priority share of study time (%)</legend>
            {TRACKS.map((t, i) => (
              <div className="field field--inline" key={t}>
                <label htmlFor={`${id}-share-${t}`}>
                  {i + 1}. {TRACK_LABEL[t]}
                </label>
                <input
                  id={`${id}-share-${t}`}
                  type="number"
                  min={0}
                  max={100}
                  step={5}
                  value={draft.shares[t]}
                  onChange={(e) => setShare(t, e.target.value)}
                />
              </div>
            ))}
            <p className={`field-hint${shareSum !== 100 ? ' text-danger' : ''}`}>Total: {shareSum}% (must be 100%)</p>
          </fieldset>
          <div className="field field--inline">
            <label htmlFor={`${id}-buffer`}>Revision &amp; catch-up buffer (%)</label>
            <input
              id={`${id}-buffer`}
              type="number"
              min={0}
              max={50}
              step={5}
              value={draft.bufferPct}
              onChange={(e) => set('bufferPct', Number(e.target.value))}
            />
          </div>
        </div>
      </details>

      <ul className="pace">
        <li>
          <span className="pace__label">Weekly study time</span>
          <span>
            {formatHours(weekly)} ({formatHours(usableWeekly)} planned)
          </span>
        </li>
        {TRACKS.map((t) => (
          <li key={t}>
            <span className="pace__label">{TRACK_LABEL[t]}</span>
            <span>≈ {formatHours((usableWeekly * (draft.shares[t] || 0)) / Math.max(shareSum, 1))} / week</span>
          </li>
        ))}
      </ul>

      <div aria-live="polite">
        {errors.length > 0 ? (
          <ul className="field-message field-message--error" role="alert">
            {errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        ) : dirty ? (
          <p className="field-message field-message--info">
            You have unsaved changes. Review them to see the effect before applying.
          </p>
        ) : beyond > 0 ? (
          <div className="field-message field-message--warning">
            <strong>{beyond} tasks don&rsquo;t fit</strong> before {formatLong(settings.endDate)} at this study time.
            {required && <> Everything is done by {formatLong(required)}.</>}
            {required && (
              <button
                type="button"
                className="btn btn--link"
                onClick={() => {
                  // Overdue work moves to today first, so measure the fit on the rescheduled plan.
                  const rescheduled = withCoreChange(settings, coreOf(settings), changeContext());
                  const fit = requiredEndDate(scheduleFor(rescheduled)) ?? required;
                  setDialog({ kind: 'extend', extendTo: fit, next: { ...rescheduled, endDate: fit } });
                }}
              >
                Extend end date to fit…
              </button>
            )}
          </div>
        ) : (
          <p className="field-message field-message--success">Every task fits before your end date.</p>
        )}
      </div>

      <div className="panel__actions">
        <button
          type="button"
          className="btn btn--primary btn--sm"
          disabled={!dirty || errors.length > 0}
          onClick={() => setDialog({ kind: 'apply', next: withCoreChange(settings, draft, changeContext()) })}
        >
          Review &amp; apply…
        </button>
        {dirty && (
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => setDraft(coreOf(settings))}>
            Discard
          </button>
        )}
        <button
          type="button"
          className="btn btn--secondary btn--sm"
          disabled={isDefault}
          onClick={() => setDialog({ kind: 'reset', next: withReset(settings, changeContext()) })}
        >
          Reset to default dates…
        </button>
        {actions}
      </div>

      {dialog?.kind === 'apply' && (
        <PlanChangeDialog
          title="Apply new plan settings?"
          next={dialog.next}
          onClose={closeDialog}
          description={
            <>
              <ul className="change-list">
                {describeChanges(settings, draft).map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
              <p>
                Confirming recalculates the schedule for <strong>DSA, Python and System Design</strong>. Completed
                tasks keep their dates and ticks. Pending tasks, including overdue ones, are rescheduled in order from{' '}
                <strong>{formatLong(resumeDate(draft))}</strong> using your study time and priorities. Custom module
                and question dates are kept.
              </p>
            </>
          }
        />
      )}
      {dialog?.kind === 'reset' && (
        <PlanChangeDialog
          title="Reset to default dates?"
          next={dialog.next}
          confirmLabel="Yes, reset"
          onClose={closeDialog}
          description={
            <p>
              The plan returns to <strong>{formatLong(DEFAULT_CORE.startDate)}</strong> –{' '}
              <strong>{formatLong(DEFAULT_CORE.endDate)}</strong> with the default study time (1.5 h on weekdays, 4 h on
              weekends), priorities (DSA 60%, Python 25%, System Design 15%) and a 10% revision buffer. Custom module
              and question dates are removed and all pending tasks are recalculated. Completed tasks keep their dates
              and ticks.
            </p>
          }
        />
      )}
      {dialog?.kind === 'extend' && (
        <PlanChangeDialog
          title="Extend the end date?"
          next={dialog.next}
          confirmLabel="Yes, extend"
          onClose={closeDialog}
          description={
            <p>
              At your current study time, every task fits if the plan ends on{' '}
              <strong>{formatLong(dialog.extendTo!)}</strong> instead of {formatLong(settings.endDate)}. Pending tasks
              are recalculated from {formatLong(resumeDate(settings))}; completed tasks keep their dates.
            </p>
          }
        />
      )}
    </section>
  );
}
