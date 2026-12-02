import { memo } from 'react';
import { ProgressBar } from '../../../components/ProgressBar';
import { formatShort } from '../../../lib/dates';
import type { ScheduledTask } from '../../../lib/scheduler';
import type { ItemStatus } from '../../../lib/status';
import { formatMinutes } from '../../plan/catalog';
import { DateChip } from '../../plan/DateChip';
import { groupRange } from '../../plan/useTrackView';
import type { StepStats } from '../types';
import type { Step } from '../utils/schedule';
import { QuestionRow } from './QuestionRow';

interface StepSectionProps {
  step: Step;
  stats: StepStats;
  isExpanded: boolean;
  isCurrent: boolean;
  canCollapse: boolean;
  onToggle: (index: number) => void;
  visibleIds: Set<string> | null;
  entry: (id: string) => ScheduledTask | undefined;
  statusOf: (id: string) => ItemStatus;
  completed: Set<string>;
  onToggleQuestion: (id: string) => void;
}

export const StepSection = memo(function StepSection({
  step,
  stats,
  isExpanded,
  isCurrent,
  canCollapse,
  onToggle,
  visibleIds,
  entry,
  statusOf,
  completed,
  onToggleQuestion,
}: StepSectionProps) {
  const complete = stats.done === stats.total;
  const bodyId = `step-body-${step.id}`;
  const ids = step.questions.map((q) => q.id);
  const range = groupRange(ids, entry);
  const minutes = step.questions.reduce((s, q) => s + q.minutes, 0);
  const label = `Step ${step.index + 1}: ${step.title}`;

  return (
    <article id={`step-${step.id}`} className={`card step${isCurrent ? ' is-current' : ''}${complete ? ' is-complete' : ''}`}>
      <div className="step__header">
        <h3 className="step__heading">
          <button
            type="button"
            className="step__toggle"
            aria-expanded={isExpanded}
            aria-controls={bodyId}
            onClick={() => onToggle(step.index)}
            disabled={!canCollapse}
          >
            <span className="step__num" aria-hidden="true">
              {complete ? '✓' : step.index + 1}
            </span>
            <span className="step__info">
              <span className="step__eyebrow">
                Step {step.index + 1}
                {isCurrent && <span className="pill pill--current">Current topic</span>}
                {complete && <span className="pill pill--success">Completed</span>}
              </span>
              <span className="step__title">{step.title}</span>
              <span className="step__meta">
                {range.first && range.last && (
                  <span>
                    {formatShort(range.first)} – {formatShort(range.last)}
                  </span>
                )}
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
                label={`Step ${step.index + 1} progress`}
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
            target={{ track: 'dsa', kind: 'module', label, taskIds: ids }}
          />
        </div>
      </div>

      {isExpanded && (
        <div className="step__body" id={bodyId}>
          {step.subSteps.map((sub) => {
            const questions = visibleIds ? sub.questions.filter((q) => visibleIds.has(q.id)) : sub.questions;
            if (questions.length === 0) return null;
            const subIds = sub.questions.map((q) => q.id);
            const subRange = groupRange(subIds, entry);
            const subDone = sub.questions.filter((q) => completed.has(q.id)).length;
            return (
              <section key={sub.id} className="substep" aria-label={sub.title}>
                <header className="substep__head">
                  <h4 className="substep__title">
                    <span className="substep__id">{sub.id.slice(1)}</span> {sub.title}
                  </h4>
                  <span className="substep__side">
                    <DateChip
                      prefix="Starts"
                      date={subRange.first}
                      anchored={subRange.anchored}
                      beyondEnd={subRange.beyondAll}
                      target={{ track: 'dsa', kind: 'submodule', label: `${sub.id.slice(1)} ${sub.title}`, taskIds: subIds }}
                    />
                    <span className="substep__count">
                      {subDone}/{sub.questions.length}
                    </span>
                  </span>
                </header>
                <ul className="question-list">
                  {questions.map((q) => (
                    <QuestionRow
                      key={q.id}
                      id={q.id}
                      number={q.order + 1}
                      title={q.title}
                      minutes={q.minutes}
                      scheduled={entry(q.id)}
                      done={completed.has(q.id)}
                      status={statusOf(q.id)}
                      onToggle={onToggleQuestion}
                    />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </article>
  );
});
