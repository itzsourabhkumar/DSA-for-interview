import { memo, useState } from 'react';
import { ProgressBar } from '../../../components/ProgressBar';
import { formatShort } from '../../../lib/dates';
import type { ScheduledTask } from '../../../lib/scheduler';
import { STATUS_LABEL, type ItemStatus } from '../../../lib/status';
import { formatMinutes } from '../../plan/catalog';
import { DateChip } from '../../plan/DateChip';
import { groupRange } from '../../plan/useTrackView';
import type { PyDifficulty, PyKind } from '../data/curriculum';
import type { PyItem, PyModule } from '../schedule';

const LEVEL_CLASS: Record<PyDifficulty, string> = {
  Beginner: 'difficulty--easy',
  Intermediate: 'difficulty--medium',
  Advanced: 'difficulty--hard',
};

const KIND_LABEL: Record<PyKind, string | null> = { lesson: null, exercise: 'Exercise', project: 'Project' };

export function LevelBadge({ level }: { level: PyDifficulty }) {
  return <span className={`difficulty ${LEVEL_CLASS[level]}`}>{level}</span>;
}

interface PyModuleSectionProps {
  module: PyModule;
  stats: { done: number; total: number };
  isExpanded: boolean;
  isCurrent: boolean;
  canCollapse: boolean;
  onToggle: (index: number) => void;
  visibleIds: Set<string> | null;
  entry: (id: string) => ScheduledTask | undefined;
  statusOf: (id: string) => ItemStatus;
  completed: Set<string>;
  onToggleItem: (id: string) => void;
}

export const PyModuleSection = memo(function PyModuleSection({
  module,
  stats,
  isExpanded,
  isCurrent,
  canCollapse,
  onToggle,
  visibleIds,
  entry,
  statusOf,
  completed,
  onToggleItem,
}: PyModuleSectionProps) {
  const complete = stats.done === stats.total;
  const bodyId = `py-module-body-${module.id}`;
  const ids = module.items.map((i) => i.id);
  const range = groupRange(ids, entry);
  const minutes = module.items.reduce((s, i) => s + i.minutes, 0);
  const items = visibleIds ? module.items.filter((i) => visibleIds.has(i.id)) : module.items;
  const practice = module.items.filter((i) => i.kind !== 'lesson').length;

  return (
    <article id={`py-module-${module.id}`} className={`card step${isCurrent ? ' is-current' : ''}${complete ? ' is-complete' : ''}`}>
      <div className="step__header">
        <h3 className="step__heading">
          <button
            type="button"
            className="step__toggle"
            aria-expanded={isExpanded}
            aria-controls={bodyId}
            onClick={() => onToggle(module.index)}
            disabled={!canCollapse}
          >
            <span className="step__num" aria-hidden="true">
              {complete ? '✓' : module.index + 1}
            </span>
            <span className="step__info">
              <span className="step__eyebrow">
                Module {module.index + 1}
                {isCurrent && <span className="pill pill--current">Current module</span>}
                {complete && <span className="pill pill--success">Completed</span>}
              </span>
              <span className="step__title">{module.title}</span>
              <span className="step__meta">
                {range.first && range.last && (
                  <span>
                    {formatShort(range.first)} – {formatShort(range.last)}
                  </span>
                )}
                <span>
                  {[
                    module.items.length - practice > 0 && `${module.items.length - practice} topics`,
                    practice > 0 && `${practice} hands-on`,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
                <span>≈ {formatMinutes(minutes)}</span>
                <span>
                  {stats.done}/{stats.total} done
                </span>
              </span>
            </span>
            <span className="step__progress">
              <ProgressBar
                value={stats.done}
                max={stats.total}
                label={`Module ${module.index + 1} progress`}
                size="sm"
                tone={complete ? 'success' : 'brand'}
              />
            </span>
            {canCollapse && <span className={`chevron${isExpanded ? ' is-open' : ''}`} aria-hidden="true" />}
          </button>
        </h3>
        <div className="step__date">
          <DateChip
            prefix="Starts"
            date={range.first}
            anchored={range.anchored}
            beyondEnd={range.beyondAll}
            target={{ track: 'python', kind: 'module', label: `Module ${module.index + 1}: ${module.title}`, taskIds: ids }}
          />
        </div>
      </div>

      {isExpanded && (
        <div className="step__body" id={bodyId}>
          <p className="module__goal">
            <strong>Goal:</strong> {module.goal}
          </p>
          <ul className="question-list">
            {items.map((item) => (
              <PyItemRow
                key={item.id}
                item={item}
                scheduled={entry(item.id)}
                done={completed.has(item.id)}
                status={statusOf(item.id)}
                onToggle={onToggleItem}
              />
            ))}
          </ul>
        </div>
      )}
    </article>
  );
});

interface PyItemRowProps {
  item: PyItem;
  scheduled: ScheduledTask | undefined;
  done: boolean;
  status: ItemStatus;
  onToggle: (id: string) => void;
}

function PyItemRow({ item, scheduled, done, status, onToggle }: PyItemRowProps) {
  const [open, setOpen] = useState(false);
  const inputId = `py-${item.id}`;
  const detailsId = `${inputId}-details`;
  const kind = KIND_LABEL[item.kind];

  return (
    <li className={`question question--${status} lesson${item.kind !== 'lesson' ? ' is-practice' : ''}`}>
      <input id={inputId} type="checkbox" className="question__check" checked={done} onChange={() => onToggle(item.id)} />
      <label htmlFor={inputId} className="question__title">
        <span className="question__num">{item.label}</span> {item.title}{' '}
        {kind && <span className={`kind kind--${item.kind}`}>{kind}</span>} <LevelBadge level={item.difficulty} />
      </label>
      <span className="question__meta">
        {status !== 'upcoming' && <span className={`status status--${status}`}>{STATUS_LABEL[status]}</span>}
        <span className="duration">
          {formatMinutes(item.minutes)}
          {scheduled && scheduled.sessions.length > 1 && ` · ${scheduled.sessions.length} sessions`}
        </span>
        <DateChip
          date={scheduled?.date}
          anchored={scheduled?.anchored}
          beyondEnd={scheduled?.beyondEnd}
          target={{ track: 'python', kind: 'task', label: item.title, taskIds: [item.id] }}
        />
        <button
          type="button"
          className="btn btn--ghost btn--xs"
          aria-expanded={open}
          aria-controls={detailsId}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? 'Hide' : 'Goal'}
        </button>
      </span>
      {open && (
        <div className="lesson__details" id={detailsId}>
          <p>
            <strong>Learning objective:</strong> {item.objective}
          </p>
          {scheduled && scheduled.sessions.length > 1 && (
            <p className="muted">
              Planned as {scheduled.sessions.length} sessions:{' '}
              {scheduled.sessions.map((s) => `${formatShort(s.date)} (${formatMinutes(s.minutes)})`).join(', ')}.
            </p>
          )}
        </div>
      )}
    </li>
  );
}
