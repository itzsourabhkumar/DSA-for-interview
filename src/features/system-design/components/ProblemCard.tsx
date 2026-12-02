import { memo } from 'react';
import type { ScheduledTask } from '../../../lib/scheduler';
import { STATUS_LABEL, type ItemStatus } from '../../../lib/status';
import { formatMinutes } from '../../plan/catalog';
import { DateChip } from '../../plan/DateChip';
import type { Difficulty } from '../data/problems';
import type { Module, Problem } from '../schedule';

export function DifficultyBadge({ difficulty }: { difficulty: Difficulty }) {
  return <span className={`difficulty difficulty--${difficulty.toLowerCase()}`}>{difficulty}</span>;
}

interface ProblemCardProps {
  problem: Problem;
  module: Module;
  scheduled: ScheduledTask | undefined;
  done: boolean;
  status: ItemStatus;
  isExpanded: boolean;
  onToggleExpanded: (id: string) => void;
  onToggleDone: (id: string) => void;
  onJumpToModule: (index: number) => void;
}

export const ProblemCard = memo(function ProblemCard({
  problem,
  module,
  scheduled,
  done,
  status,
  isExpanded,
  onToggleExpanded,
  onToggleDone,
  onJumpToModule,
}: ProblemCardProps) {
  const checkId = `check-${problem.id}`;
  const bodyId = `body-${problem.id}`;

  return (
    <article id={`sd-problem-${problem.id}`} className={`card problem problem--${status}`}>
      <div className="problem__head">
        <input
          id={checkId}
          type="checkbox"
          className="question__check"
          checked={done}
          onChange={() => onToggleDone(problem.id)}
          aria-label={`Mark "${problem.title}" as completed`}
        />
        <button
          type="button"
          className="problem__toggle"
          aria-expanded={isExpanded}
          aria-controls={bodyId}
          onClick={() => onToggleExpanded(problem.id)}
        >
          <span className="problem__titles">
            <span className="problem__eyebrow">
              Problem {problem.number}
              <DifficultyBadge difficulty={problem.difficulty} />
              {status !== 'upcoming' && <span className={`status status--${status}`}>{STATUS_LABEL[status]}</span>}
            </span>
            <span className="problem__title">{problem.title}</span>
            <span className="problem__statement-preview">{problem.statement}</span>
          </span>
          <span className="problem__side">
            <span className="duration">
              {formatMinutes(problem.minutes)}
              {scheduled && scheduled.sessions.length > 1 && ` · ${scheduled.sessions.length} sessions`}
            </span>
            <span className={`chevron${isExpanded ? ' is-open' : ''}`} aria-hidden="true" />
          </span>
        </button>
        <div className="problem__date">
          <DateChip
            prefix="Due"
            date={scheduled?.date}
            anchored={scheduled?.anchored}
            beyondEnd={scheduled?.beyondEnd}
            target={{ track: 'sd', kind: 'task', label: problem.title, taskIds: [problem.id] }}
          />
        </div>
      </div>

      {isExpanded && (
        <div className="problem__body" id={bodyId}>
          <p className="problem__prereq">
            Study first:{' '}
            <button type="button" className="btn btn--link" onClick={() => onJumpToModule(module.index)}>
              Module {module.index + 1}: {module.title}
            </button>
          </p>

          <div className="problem__section">
            <h4>Key concepts</h4>
            <ul className="chips">
              {problem.concepts.map((c) => (
                <li key={c} className="chip">
                  {c}
                </li>
              ))}
            </ul>
          </div>

          <div className="problem__grid">
            <div className="problem__section">
              <h4>Functional requirements</h4>
              <ul className="bullets">
                {problem.functional.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
            <div className="problem__section">
              <h4>Non-functional requirements</h4>
              <ul className="bullets">
                {problem.nonFunctional.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="problem__section">
            <h4>Expected learning outcomes</h4>
            <ul className="bullets bullets--check">
              {problem.outcomes.map((o) => (
                <li key={o}>{o}</li>
              ))}
            </ul>
          </div>

          <details className="reveal">
            <summary>Hints ({problem.hints.length})</summary>
            <ol className="bullets bullets--numbered">
              {problem.hints.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ol>
          </details>
          <details className="reveal">
            <summary>Solution outline</summary>
            <ol className="bullets bullets--numbered">
              {problem.outline.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </details>
        </div>
      )}
    </article>
  );
});
