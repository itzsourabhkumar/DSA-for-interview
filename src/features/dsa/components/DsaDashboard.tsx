import { useCallback, useMemo, useState } from 'react';
import { useConfirm } from '../../../components/ConfirmProvider';
import { FilterToolbar } from '../../../components/FilterToolbar';
import { TopicProgressList } from '../../../components/TopicProgressList';
import { matchesFilter, type ItemFilter } from '../../../lib/status';
import { formatHours } from '../../plan/catalog';
import { ScheduleControls } from '../../plan/ScheduleControls';
import { TrackOverview } from '../../plan/TrackOverview';
import { TrackTodayPanel } from '../../plan/TrackTodayPanel';
import { useTrackView } from '../../plan/useTrackView';
import { SHEET_URL } from '../data/a2zSheet';
import { shortStepTitle, type StepStats } from '../types';
import { ALL_QUESTIONS, DSA_TOTAL_MINUTES, STEPS, TOTAL_QUESTIONS } from '../utils/schedule';
import { StepSection } from './StepSection';

const QUESTION_BY_ID = new Map(ALL_QUESTIONS.map((q) => [q.id, q]));

export function DsaDashboard() {
  const view = useTrackView('dsa');
  const { progress, entry, statusOf, nextPending, overdueCount } = view;
  const { completed, toggle: toggleQuestion, reset: resetProgress } = progress;
  const confirm = useConfirm();

  const stepStats: StepStats[] = useMemo(
    () =>
      STEPS.map((step) => ({
        total: step.questions.length,
        done: step.questions.filter((q) => completed.has(q.id)).length,
      })),
    [completed],
  );

  /** The "current" topic is the first step that still has a pending question. */
  const currentStepIndex = nextPending ? (QUESTION_BY_ID.get(nextPending.id)?.stepIndex ?? -1) : -1;

  // ---- Topic expansion and filtering -------------------------------------------------
  const [expanded, setExpanded] = useState<Set<number>>(() => new Set(currentStepIndex >= 0 ? [currentStepIndex] : [0]));
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<ItemFilter>('all');

  const normalizedQuery = query.trim().toLowerCase();
  const isFiltering = normalizedQuery !== '' || filter !== 'all';

  const filterCounts = useMemo(
    () => ({
      all: TOTAL_QUESTIONS,
      pending: TOTAL_QUESTIONS - completed.size,
      completed: completed.size,
      overdue: overdueCount,
    }),
    [completed, overdueCount],
  );

  /** Question IDs that match the current search + filter (null when not filtering). */
  const visibleIds = useMemo(() => {
    if (!isFiltering) return null;
    const ids = new Set<string>();
    for (const step of STEPS) {
      for (const sub of step.subSteps) {
        const subMatches = sub.title.toLowerCase().includes(normalizedQuery);
        for (const q of sub.questions) {
          const passesQuery = !normalizedQuery || subMatches || q.title.toLowerCase().includes(normalizedQuery);
          if (passesQuery && matchesFilter(filter, statusOf(q.id))) ids.add(q.id);
        }
      }
    }
    return ids;
  }, [isFiltering, normalizedQuery, filter, statusOf]);

  const toggleStep = useCallback((index: number) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }, []);

  const clearFilters = () => {
    setQuery('');
    setFilter('all');
  };

  const jumpToStep = (index: number) => {
    clearFilters();
    setExpanded((prev) => new Set(prev).add(index));
    requestAnimationFrame(() => {
      document.getElementById(`step-${STEPS[index].id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const showOverdue = () => {
    setQuery('');
    setFilter('overdue');
    requestAnimationFrame(() => document.getElementById('dsa-sheet')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  };

  const onResetProgress = async () => {
    const ok = await confirm({
      title: 'Reset DSA progress?',
      message: 'Every DSA question will be marked as pending. Your schedule and the other tracks are not affected.',
      confirmLabel: 'Yes, reset progress',
      cancelLabel: 'No, keep progress',
      tone: 'danger',
    });
    if (ok) resetProgress();
  };

  const visibleSteps = STEPS.filter((step) => !visibleIds || step.questions.some((q) => visibleIds.has(q.id)));
  const doneMinutes = ALL_QUESTIONS.filter((q) => completed.has(q.id)).reduce((s, q) => s + q.minutes, 0);

  return (
    <div className="dsa">
      <TrackOverview
        track="dsa"
        eyebrow="Learning plan"
        title="Striver’s A2Z DSA Sheet"
        link={{ href: SHEET_URL, label: 'Open original sheet' }}
        stats={[
          { label: 'Total questions', value: TOTAL_QUESTIONS },
          { label: 'Completed', value: completed.size, tone: 'success' },
          { label: 'Pending', value: TOTAL_QUESTIONS - completed.size, tone: 'warning' },
          { label: 'Completion', value: `${Math.round((completed.size / TOTAL_QUESTIONS) * 100)}%`, tone: 'brand' },
          {
            label: 'Study time',
            value: (
              <>
                {formatHours(doneMinutes)}
                <small> / {formatHours(DSA_TOTAL_MINUTES)}</small>
              </>
            ),
          },
        ]}
        currentLabel="Current topic"
        current={currentStepIndex >= 0 ? `Step ${currentStepIndex + 1}: ${STEPS[currentStepIndex].title}` : null}
        doneMessage="Sheet complete! Every question is marked done."
      />

      <div className="dsa-layout">
        <aside className="dsa-layout__aside" aria-label="Plan tools">
          <TrackTodayPanel track="dsa" onShowOverdue={showOverdue} />
          <ScheduleControls
            actions={
              <button
                type="button"
                className="btn btn--danger-ghost btn--sm"
                onClick={onResetProgress}
                disabled={completed.size === 0}
              >
                Reset DSA progress…
              </button>
            }
          />
          <TopicProgressList
            title="Topic-wise progress"
            items={STEPS.map((step) => ({
              key: String(step.index),
              badge: step.index + 1,
              name: shortStepTitle(step.title),
              done: stepStats[step.index].done,
              total: stepStats[step.index].total,
              current: step.index === currentStepIndex,
            }))}
            onJump={(key) => jumpToStep(Number(key))}
          />
        </aside>

        <section className="dsa-layout__main" id="dsa-sheet" aria-label="Striver's A2Z DSA Sheet">
          <FilterToolbar
            query={query}
            onQueryChange={setQuery}
            filter={filter}
            onFilterChange={setFilter}
            counts={filterCounts}
            onExpandAll={() => setExpanded(new Set(STEPS.map((s) => s.index)))}
            onCollapseAll={() => setExpanded(new Set())}
            resultCount={visibleIds ? visibleIds.size : null}
          />

          {visibleSteps.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state__title">No questions match</p>
              <p className="empty-state__text">
                {filter === 'overdue' && !normalizedQuery
                  ? "You're all caught up. Nothing is overdue."
                  : filter === 'completed' && !normalizedQuery
                    ? 'Nothing completed yet. Tick a question once you have solved it.'
                    : 'Try a different search term or filter.'}
              </p>
              <button type="button" className="btn btn--secondary" onClick={clearFilters}>
                Clear filters
              </button>
            </div>
          ) : (
            <div className="step-list">
              {visibleSteps.map((step) => (
                <StepSection
                  key={step.id}
                  step={step}
                  stats={stepStats[step.index]}
                  isExpanded={isFiltering || expanded.has(step.index)}
                  isCurrent={step.index === currentStepIndex}
                  canCollapse={!isFiltering}
                  onToggle={toggleStep}
                  visibleIds={visibleIds}
                  entry={entry}
                  statusOf={statusOf}
                  completed={completed}
                  onToggleQuestion={toggleQuestion}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
