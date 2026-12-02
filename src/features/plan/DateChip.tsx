import { formatShort } from '../../lib/dates';
import type { RescheduleTarget } from './catalog';
import { useReschedule } from './Reschedule';

interface DateChipProps {
  date: string | undefined;
  target: RescheduleTarget;
  beyondEnd?: boolean;
  anchored?: boolean;
  /** Text before the date, e.g. "Starts". */
  prefix?: string;
}

/** A target date that opens the reschedule dialog when clicked. */
export function DateChip({ date, target, beyondEnd, anchored, prefix }: DateChipProps) {
  const open = useReschedule();
  return (
    <button
      type="button"
      className={`date-chip${beyondEnd ? ' is-beyond' : ''}${anchored ? ' is-anchored' : ''}`}
      onClick={(e) => {
        e.stopPropagation();
        open(target);
      }}
      title={`${anchored ? 'Custom date. ' : ''}Change the date of "${target.label}"`}
      aria-label={`${prefix ? `${prefix} ` : ''}${date ? formatShort(date) : 'unscheduled'}. Change date of ${target.label}`}
    >
      {prefix && <span className="date-chip__prefix">{prefix}</span>}
      <time dateTime={date}>{date ? formatShort(date) : '—'}</time>
      <svg className="date-chip__icon" viewBox="0 0 16 16" width="12" height="12" aria-hidden="true">
        <path
          d="M11.7 1.3a1 1 0 0 1 1.4 0l1.6 1.6a1 1 0 0 1 0 1.4l-8.2 8.2-3.3.8.8-3.3 7.7-7.7Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
