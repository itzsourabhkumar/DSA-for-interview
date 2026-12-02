import { createContext, useCallback, useContext, useId, useMemo, useState, type ReactNode } from 'react';
import { Modal } from '../../components/Modal';
import { formatLong, formatWithWeekday, toDayNumber } from '../../lib/dates';
import { ChangePreview } from './ChangePreview';
import { TASK_BY_ID, TASKS_BY_TRACK, TRACK_LABEL, formatMinutes, type RescheduleTarget } from './catalog';
import { useLearningPlan } from './LearningPlanContext';
import { scheduleFor, weeklyAvailability, withAnchor } from './planModel';

type OpenReschedule = (target: RescheduleTarget) => void;
const RescheduleContext = createContext<OpenReschedule | null>(null);

/** Provides `useReschedule()` to open the date-edit dialog from any module, sub-module or task. */
export function RescheduleProvider({ children }: { children: ReactNode }) {
  const [target, setTarget] = useState<RescheduleTarget | null>(null);
  const open = useCallback<OpenReschedule>((t) => setTarget(t), []);
  return (
    <RescheduleContext.Provider value={open}>
      {children}
      {target && <RescheduleDialog target={target} onClose={() => setTarget(null)} />}
    </RescheduleContext.Provider>
  );
}

export function useReschedule(): OpenReschedule {
  const ctx = useContext(RescheduleContext);
  if (!ctx) throw new Error('useReschedule must be used inside <RescheduleProvider>.');
  return ctx;
}

const KIND_LABEL: Record<RescheduleTarget['kind'], string> = {
  task: 'task',
  module: 'module',
  submodule: 'sub-module',
};

function RescheduleDialog({ target, onClose }: { target: RescheduleTarget; onClose: () => void }) {
  const { settings, schedule, commit, startDate, endDate } = useLearningPlan();
  const inputId = useId();
  const firstId = target.taskIds[0];
  const current = schedule.tasks.get(firstId);
  const anchor = settings.anchors[firstId];
  const [date, setDate] = useState(current?.start ?? startDate);
  const [clearing, setClearing] = useState(false);

  const valid = toDayNumber(date) !== null;
  const next = useMemo(
    () => (clearing ? withAnchor(settings, firstId, null) : valid ? withAnchor(settings, firstId, date) : null),
    [clearing, settings, firstId, date, valid],
  );
  const after = useMemo(() => (next ? scheduleFor(next) : null), [next]);
  const newStart = after?.tasks.get(firstId)?.start;
  const changes = !!after && [...after.tasks].some(([id, t]) => {
    const b = schedule.tasks.get(id);
    return !b || b.start !== t.start || b.date !== t.date;
  });

  // Explain when the requested date cannot be honoured exactly.
  let note: ReactNode = null;
  if (!clearing && valid && newStart && newStart !== date) {
    const order = TASK_BY_ID.get(firstId)?.order ?? 0;
    const prev = order > 0 ? TASKS_BY_TRACK[target.track][order - 1] : null;
    const prevDue = prev ? schedule.tasks.get(prev.id)?.date : null;
    const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
    const noTime = weeklyAvailability(settings.availability)[weekday] === 0;
    note =
      newStart > date && prevDue && prevDue >= date ? (
        <>
          Tasks stay in order, so this can start no earlier than <strong>{formatLong(newStart)}</strong>: the previous{' '}
          {TRACK_LABEL[target.track]} task (&ldquo;{prev!.title}&rdquo;) is due {formatLong(prevDue)}. To start sooner,
          move an earlier module first.
        </>
      ) : newStart > date && noTime ? (
        <>
          You have no study time on that weekday, so it starts on the next study day:{' '}
          <strong>{formatLong(newStart)}</strong>.
        </>
      ) : (
        <>
          The first day with free {TRACK_LABEL[target.track]} time is <strong>{formatLong(newStart)}</strong>.
        </>
      );
  }

  const totalMinutes = target.taskIds.reduce((s, id) => s + (TASK_BY_ID.get(id)?.minutes ?? 0), 0);
  const kind = KIND_LABEL[target.kind];

  return (
    <Modal
      title={`Change ${kind} date`}
      size="lg"
      onCancel={onClose}
      footer={
        <>
          <button type="button" className="btn btn--secondary" onClick={onClose} data-autofocus>
            No, keep current dates
          </button>
          <button
            type="button"
            className="btn btn--primary"
            disabled={!next || !changes}
            onClick={() => {
              if (next) commit(next);
              onClose();
            }}
          >
            {clearing ? 'Yes, use automatic date' : 'Yes, reschedule'}
          </button>
        </>
      }
    >
      <div className="modal__description">
        <p>
          <span className={`tag tag--${target.track}`}>{TRACK_LABEL[target.track]}</span>{' '}
          <strong>{target.label}</strong>
        </p>
        <p className="muted">
          {target.taskIds.length > 1 ? `${target.taskIds.length} tasks · ` : ''}
          {formatMinutes(totalMinutes)} estimated · currently starts{' '}
          {current ? formatWithWeekday(current.start) : 'unscheduled'}
          {anchor && ' (custom date)'}
        </p>
      </div>

      <div className="reschedule__field">
        <label htmlFor={inputId}>New start date</label>
        <input
          id={inputId}
          type="date"
          value={clearing ? (current?.start ?? '') : date}
          disabled={clearing}
          onChange={(e) => setDate(e.target.value)}
          aria-invalid={!valid}
        />
        {anchor && (
          <label className="reschedule__clear">
            <input type="checkbox" checked={clearing} onChange={(e) => setClearing(e.target.checked)} />
            Remove the custom date and let the scheduler place it automatically
          </label>
        )}
      </div>

      {!valid && !clearing && <p className="field-message field-message--error">Please choose a valid date.</p>}
      {valid && !clearing && date < startDate && (
        <p className="field-message field-message--warning">
          That is before the plan starts ({formatLong(startDate)}), so it will start on the first available day.
        </p>
      )}
      {valid && !clearing && date > endDate && (
        <p className="field-message field-message--warning">That is after the plan&rsquo;s end date ({formatLong(endDate)}).</p>
      )}
      {note && <p className="callout callout--info">{note}</p>}

      <p className="reschedule__rule">
        If you confirm, this {kind} starts on {newStart ? <strong>{formatLong(newStart)}</strong> : 'the chosen date'} and
        every later {TRACK_LABEL[target.track]} task moves with it, in the same order and within your daily study time.
        Earlier tasks and completed ticks are not changed. If you choose No, nothing changes.
      </p>

      {after && <ChangePreview before={schedule} after={after} focusTrack={target.track} />}
    </Modal>
  );
}
