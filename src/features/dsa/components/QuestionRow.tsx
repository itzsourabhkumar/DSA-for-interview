import { memo } from 'react';
import type { ScheduledTask } from '../../../lib/scheduler';
import { STATUS_LABEL, type ItemStatus } from '../../../lib/status';
import { formatMinutes } from '../../plan/catalog';
import { DateChip } from '../../plan/DateChip';

interface QuestionRowProps {
  id: string;
  number: number;
  title: string;
  minutes: number;
  scheduled: ScheduledTask | undefined;
  done: boolean;
  status: ItemStatus;
  onToggle: (id: string) => void;
}

export const QuestionRow = memo(function QuestionRow({
  id,
  number,
  title,
  minutes,
  scheduled,
  done,
  status,
  onToggle,
}: QuestionRowProps) {
  const inputId = `q-${id}`;
  return (
    <li className={`question question--${status}`}>
      <input
        id={inputId}
        type="checkbox"
        className="question__check"
        checked={done}
        onChange={() => onToggle(id)}
        aria-describedby={`${inputId}-meta`}
      />
      <label htmlFor={inputId} className="question__title">
        <span className="question__num">{number}.</span> {title}
      </label>
      <span className="question__meta" id={`${inputId}-meta`}>
        {status !== 'upcoming' && <span className={`status status--${status}`}>{STATUS_LABEL[status]}</span>}
        <span className="duration" title="Estimated study time">
          {formatMinutes(minutes)}
          {scheduled && scheduled.sessions.length > 1 && ` · ${scheduled.sessions.length} sessions`}
        </span>
        <DateChip
          date={scheduled?.date}
          anchored={scheduled?.anchored}
          beyondEnd={scheduled?.beyondEnd}
          target={{ track: 'dsa', kind: 'task', label: title, taskIds: [id] }}
        />
      </span>
    </li>
  );
});
