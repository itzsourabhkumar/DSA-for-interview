import { memo, useState } from 'react';
import { ProgressBar } from '../../../components/ProgressBar';
import { formatShort } from '../../../lib/dates';
import type { ScheduledTask } from '../../../lib/scheduler';
import { STATUS_LABEL, type ItemStatus } from '../../../lib/status';
import { formatMinutes } from '../../plan/catalog';
import { DateChip } from '../../plan/DateChip';
import { groupRange } from '../../plan/useTrackView';
import type { Lesson, Module } from '../schedule';
import { DifficultyBadge } from './ProblemCard';

interface ModuleStats {
  done: number;
  total: number;
}

interface ModuleSectionProps {
  module: Module;
  stats: ModuleStats;
  isExpanded: boolean;
  isCurrent: boolean;
  canCollapse: boolean;
  onToggle: (index: number) => void;
  visibleIds: Set<string> | null;
  entry: (id: string) => ScheduledTask | undefined;
  statusOf: (id: string) => ItemStatus;
  completed: Set<string>;
  onToggleItem: (id: string) => void;
  onOpenProblem: (id: string) => void;
}

export const ModuleSection = memo(function ModuleSection({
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
  onOpenProblem,
}: ModuleSectionProps) {
  const complete = stats.done === stats.total;
  const bodyId = `sd-module-body-${module.id}`;
  const ids = [...module.lessons.map((l) => l.id), ...module.problems.map((p) => p.id)];
  const range = groupRange(ids, entry);
  const minutes = [...module.lessons, ...module.problems].reduce((s, x) => s + x.minutes, 0);

  const lessons = visibleIds ? module.lessons.filter((l) => visibleIds.has(l.id)) : module.lessons;
  const problems = visibleIds ? module.problems.filter((p) => visibleIds.has(p.id)) : module.problems;

  return (
    <article id={`sd-module-${module.id}`} className={`card step${isCurrent ? ' is-current' : ''}${complete ? ' is-complete' : ''}`}>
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
                  {module.lessons.length} lessons
                  {module.problems.length > 0 &&
                    ` · ${module.problems.length} problem${module.problems.length === 1 ? '' : 's'}`}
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
            target={{ track: 'sd', kind: 'module', label: `Module ${module.index + 1}: ${module.title}`, taskIds: ids }}
          />
        </div>
      </div>

      {isExpanded && (
        <div className="step__body" id={bodyId}>
          <p className="module__goal">
            <strong>Goal:</strong> {module.goal}
          </p>

          {lessons.length > 0 && (
            <ul className="question-list">
              {lessons.map((lesson) => (
                <LessonRow
                  key={lesson.id}
                  lesson={lesson}
                  scheduled={entry(lesson.id)}
                  done={completed.has(lesson.id)}
                  status={statusOf(lesson.id)}
                  onToggle={onToggleItem}
                />
              ))}
            </ul>
          )}

          {problems.length > 0 && (
            <div className="module__problems">
              <h4 className="substep__title">Interview practice unlocked</h4>
              <ul className="question-list">
                {problems.map((p) => {
                  const scheduled = entry(p.id);
                  const status = statusOf(p.id);
                  return (
                    <li key={p.id} className={`question question--${status}`}>
                      <input
                        id={`rm-${p.id}`}
                        type="checkbox"
                        className="question__check"
                        checked={completed.has(p.id)}
                        onChange={() => onToggleItem(p.id)}
                      />
                      <label htmlFor={`rm-${p.id}`} className="question__title">
                        {p.title} <DifficultyBadge difficulty={p.difficulty} />
                      </label>
                      <span className="question__meta">
                        {status !== 'upcoming' && <span className={`status status--${status}`}>{STATUS_LABEL[status]}</span>}
                        <span className="duration">
                          {formatMinutes(p.minutes)}
                          {scheduled && scheduled.sessions.length > 1 && ` · ${scheduled.sessions.length} sessions`}
                        </span>
                        <DateChip
                          date={scheduled?.date}
                          anchored={scheduled?.anchored}
                          beyondEnd={scheduled?.beyondEnd}
                          target={{ track: 'sd', kind: 'task', label: p.title, taskIds: [p.id] }}
                        />
                        <button type="button" className="btn btn--ghost btn--xs" onClick={() => onOpenProblem(p.id)}>
                          Details
                        </button>
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      )}
    </article>
  );
});

interface LessonRowProps {
  lesson: Lesson;
  scheduled: ScheduledTask | undefined;
  done: boolean;
  status: ItemStatus;
  onToggle: (id: string) => void;
}

function LessonRow({ lesson, scheduled, done, status, onToggle }: LessonRowProps) {
  const [open, setOpen] = useState(false);
  const inputId = `lesson-${lesson.id}`;
  const detailsId = `${inputId}-details`;

  return (
    <li className={`question question--${status} lesson${open ? ' is-open' : ''}`}>
      <input id={inputId} type="checkbox" className="question__check" checked={done} onChange={() => onToggle(lesson.id)} />
      <label htmlFor={inputId} className="question__title">
        <span className="question__num">{lesson.label}</span> {lesson.title}
      </label>
      <span className="question__meta">
        {status !== 'upcoming' && <span className={`status status--${status}`}>{STATUS_LABEL[status]}</span>}
        <span className="duration">{formatMinutes(lesson.minutes)}</span>
        <DateChip
          date={scheduled?.date}
          anchored={scheduled?.anchored}
          beyondEnd={scheduled?.beyondEnd}
          target={{ track: 'sd', kind: 'task', label: lesson.title, taskIds: [lesson.id] }}
        />
        <button
          type="button"
          className="btn btn--ghost btn--xs"
          aria-expanded={open}
          aria-controls={detailsId}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? 'Hide' : 'Learn'}
        </button>
      </span>
      {open && (
        <div className="lesson__details" id={detailsId}>
          <p>{lesson.summary}</p>
          <ul className="bullets">
            {lesson.keyPoints.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <p className="lesson__exercise">
            <strong>Exercise:</strong> {lesson.exercise}
          </p>
        </div>
      )}
    </li>
  );
}
