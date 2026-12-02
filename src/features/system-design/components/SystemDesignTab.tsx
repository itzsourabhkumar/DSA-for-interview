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
import { PHASES, REFERENCE_COURSE_URL } from '../data/roadmap';
import { SD_ITEM_BY_ID, SD_ITEMS, SD_LESSONS, SD_MODULES, SD_PROBLEMS, SD_TOTAL_MINUTES, type SdItem } from '../schedule';
import { ModuleSection } from './ModuleSection';
import { ProblemCard } from './ProblemCard';

type View = 'roadmap' | 'problems';

function itemSearchText(item: SdItem): string {
  if (item.kind === 'lesson') {
    const l = item.lesson;
    return [l.title, l.summary, ...l.keyPoints].join(' ').toLowerCase();
  }
  const p = item.problem;
  return [p.title, p.statement, p.difficulty, ...p.concepts].join(' ').toLowerCase();
}

const SEARCH_INDEX = new Map(SD_ITEMS.map((item) => [item.id, itemSearchText(item)]));

/** Phases that unlock at least one problem, numbered 1..n in learning order. */
const PROBLEM_STAGES = PHASES.filter((phase) => SD_PROBLEMS.some((p) => SD_MODULES[p.moduleIndex].phase.id === phase.id)).map(
  (phase, i) => ({ phase, stage: i + 1 }),
);

export function SystemDesignTab() {
  const { progress, entry, statusOf, nextPending } = useTrackView('sd');
  const { completed, toggle, reset } = progress;
  const confirm = useConfirm();

  const [view, setView] = useState<View>('roadmap');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<ItemFilter>('all');

  const currentModuleIndex = nextPending ? (SD_ITEM_BY_ID.get(nextPending.id)?.moduleIndex ?? -1) : -1;

  const moduleStats = useMemo(
    () =>
      SD_MODULES.map((m) => {
        const ids = [...m.lessons.map((l) => l.id), ...m.problems.map((p) => p.id)];
        return { total: ids.length, done: ids.filter((id) => completed.has(id)).length };
      }),
    [completed],
  );

  // ---- Filtering ------------------------------------------------------------------------
  const normalizedQuery = query.trim().toLowerCase();
  const isFiltering = normalizedQuery !== '' || filter !== 'all';
  const viewItems = useMemo(() => SD_ITEMS.filter((item) => view === 'roadmap' || item.kind === 'problem'), [view]);

  const visibleIds = useMemo(() => {
    if (!isFiltering) return null;
    const ids = new Set<string>();
    for (const item of viewItems) {
      if (!matchesFilter(filter, statusOf(item.id))) continue;
      if (normalizedQuery && !SEARCH_INDEX.get(item.id)!.includes(normalizedQuery)) continue;
      ids.add(item.id);
    }
    return ids;
  }, [isFiltering, viewItems, filter, statusOf, normalizedQuery]);

  const counts = useMemo(() => {
    const result: Record<ItemFilter, number> = { all: 0, pending: 0, completed: 0, overdue: 0 };
    for (const item of viewItems) {
      const status = statusOf(item.id);
      for (const f of ['all', 'pending', 'completed', 'overdue'] as const) if (matchesFilter(f, status)) result[f]++;
    }
    return result;
  }, [viewItems, statusOf]);

  // ---- Expansion --------------------------------------------------------------------------
  const [expandedModules, setExpandedModules] = useState<Set<number>>(
    () => new Set([currentModuleIndex >= 0 ? currentModuleIndex : 0]),
  );
  const [expandedProblems, setExpandedProblems] = useState<Set<string>>(() => new Set());

  const toggleModule = useCallback((index: number) => {
    setExpandedModules((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }, []);

  const toggleProblem = useCallback((id: string) => {
    setExpandedProblems((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const expandAll = () => {
    if (view === 'roadmap') setExpandedModules(new Set(SD_MODULES.map((m) => m.index)));
    else setExpandedProblems(new Set(SD_PROBLEMS.map((p) => p.id)));
  };
  const collapseAll = () => {
    if (view === 'roadmap') setExpandedModules(new Set());
    else setExpandedProblems(new Set());
  };

  const clearFilters = () => {
    setQuery('');
    setFilter('all');
  };

  const scrollTo = (elementId: string) =>
    requestAnimationFrame(() => document.getElementById(elementId)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));

  const jumpToModule = (index: number) => {
    clearFilters();
    setView('roadmap');
    setExpandedModules((prev) => new Set(prev).add(index));
    scrollTo(`sd-module-${SD_MODULES[index].id}`);
  };

  const openProblem = useCallback((id: string) => {
    setQuery('');
    setFilter('all');
    setView('problems');
    setExpandedProblems((prev) => new Set(prev).add(id));
    scrollTo(`sd-problem-${id}`);
  }, []);

  const showOverdue = () => {
    setQuery('');
    setFilter('overdue');
    scrollTo('sd-content');
  };

  const onResetProgress = async () => {
    const ok = await confirm({
      title: 'Reset System Design progress?',
      message: 'Every lesson and interview problem will be marked as pending. Your schedule and other tracks are not affected.',
      confirmLabel: 'Yes, reset progress',
      cancelLabel: 'No, keep progress',
      tone: 'danger',
    });
    if (ok) reset();
  };

  // ---- Render -----------------------------------------------------------------------------
  const visibleModules = SD_MODULES.filter(
    (m) => !visibleIds || [...m.lessons, ...m.problems].some((x) => visibleIds.has(x.id)),
  );
  const visibleProblems = SD_PROBLEMS.filter((p) => !visibleIds || visibleIds.has(p.id));
  const nothingVisible = view === 'roadmap' ? visibleModules.length === 0 : visibleProblems.length === 0;
  const lessonsDone = SD_LESSONS.filter((l) => completed.has(l.id)).length;
  const problemsDone = SD_PROBLEMS.filter((p) => completed.has(p.id)).length;
  const currentModule = currentModuleIndex >= 0 ? SD_MODULES[currentModuleIndex] : null;

  const viewSwitch = (
    <div className="segmented segmented--view" role="tablist" aria-label="System Design view">
      {(
        [
          ['roadmap', `Roadmap · ${SD_LESSONS.length} lessons`],
          ['problems', `Interview problems · ${SD_PROBLEMS.length}`],
        ] as const
      ).map(([id, label]) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={view === id}
          className={`segmented__btn${view === id ? ' is-active' : ''}`}
          onClick={() => setView(id)}
        >
          {label}
        </button>
      ))}
    </div>
  );

  return (
    <div className="dsa">
      <TrackOverview
        track="sd"
        eyebrow="Learning roadmap"
        title="System Design"
        link={{ href: REFERENCE_COURSE_URL, label: 'Reference course' }}
        stats={[
          {
            label: 'Lessons',
            value: (
              <>
                {lessonsDone}
                <small> / {SD_LESSONS.length}</small>
              </>
            ),
          },
          {
            label: 'Interview problems',
            value: (
              <>
                {problemsDone}
                <small> / {SD_PROBLEMS.length}</small>
              </>
            ),
          },
          { label: 'Completed', value: completed.size, tone: 'success' },
          { label: 'Pending', value: SD_ITEMS.length - completed.size, tone: 'warning' },
          { label: 'Total study time', value: formatHours(SD_TOTAL_MINUTES) },
        ]}
        currentLabel="Current module"
        current={currentModule ? `Module ${currentModule.index + 1}: ${currentModule.title}` : null}
        doneMessage="Roadmap complete! Every lesson and problem is marked done."
        note={
          <>
            Roadmap structure inspired by <em>Grokking the System Design Interview</em>. Lessons, summaries and
            exercises are original; problems are representative interview practice, not a list of the course&rsquo;s
            questions.
          </>
        }
      />

      <div className="dsa-layout">
        <aside className="dsa-layout__aside" aria-label="System Design plan tools">
          <TrackTodayPanel
            track="sd"
            onShowOverdue={showOverdue}
            renderExtra={(task) =>
              task.id.startsWith('sd.p.') ? (
                <button type="button" className="btn btn--link today__open" onClick={() => openProblem(task.id)}>
                  Open problem
                </button>
              ) : null
            }
          />
          <ScheduleControls
            actions={
              <button
                type="button"
                className="btn btn--danger-ghost btn--sm"
                onClick={onResetProgress}
                disabled={completed.size === 0}
              >
                Reset SD progress…
              </button>
            }
          />
          <TopicProgressList
            title="Module progress"
            items={SD_MODULES.map((m) => ({
              key: String(m.index),
              badge: m.index + 1,
              name: m.title,
              done: moduleStats[m.index].done,
              total: moduleStats[m.index].total,
              current: m.index === currentModuleIndex,
            }))}
            onJump={(key) => jumpToModule(Number(key))}
          />
        </aside>

        <section className="dsa-layout__main" id="sd-content" aria-label="System Design roadmap">
          <FilterToolbar
            query={query}
            onQueryChange={setQuery}
            filter={filter}
            onFilterChange={setFilter}
            counts={counts}
            onExpandAll={expandAll}
            onCollapseAll={collapseAll}
            resultCount={visibleIds ? visibleIds.size : null}
            searchPlaceholder={view === 'roadmap' ? 'Search lessons, concepts or problems…' : 'Search problems or concepts…'}
            leading={viewSwitch}
          />

          {nothingVisible ? (
            <div className="empty-state">
              <p className="empty-state__title">Nothing matches</p>
              <p className="empty-state__text">
                {filter === 'overdue' && !normalizedQuery
                  ? "You're all caught up. Nothing is overdue."
                  : filter === 'completed' && !normalizedQuery
                    ? 'Nothing completed yet. Tick a lesson or problem once you have studied it.'
                    : 'Try a different search term or filter.'}
              </p>
              <button type="button" className="btn btn--secondary" onClick={clearFilters}>
                Clear filters
              </button>
            </div>
          ) : view === 'roadmap' ? (
            <div className="step-list">
              {PHASES.map((phase, phaseIndex) => {
                const modules = visibleModules.filter((m) => m.phase.id === phase.id);
                if (modules.length === 0) return null;
                const all = SD_MODULES.filter((m) => m.phase.id === phase.id);
                const done = all.reduce((s, m) => s + moduleStats[m.index].done, 0);
                const total = all.reduce((s, m) => s + moduleStats[m.index].total, 0);
                return (
                  <section key={phase.id} className="phase" aria-labelledby={`phase-${phase.id}`}>
                    <header className="phase__head">
                      <div>
                        <p className="eyebrow">Phase {phaseIndex + 1}</p>
                        <h3 id={`phase-${phase.id}`} className="phase__title">
                          {phase.title}
                        </h3>
                        <p className="phase__desc">{phase.description}</p>
                      </div>
                      <span className="phase__count">
                        {done}/{total}
                      </span>
                    </header>
                    <div className="step-list">
                      {modules.map((m) => (
                        <ModuleSection
                          key={m.id}
                          module={m}
                          stats={moduleStats[m.index]}
                          isExpanded={isFiltering || expandedModules.has(m.index)}
                          isCurrent={m.index === currentModuleIndex}
                          canCollapse={!isFiltering}
                          onToggle={toggleModule}
                          visibleIds={visibleIds}
                          entry={entry}
                          statusOf={statusOf}
                          completed={completed}
                          onToggleItem={toggle}
                          onOpenProblem={openProblem}
                        />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          ) : (
            <div className="step-list">
              {PROBLEM_STAGES.map(({ phase, stage }) => {
                const problems = visibleProblems.filter((p) => SD_MODULES[p.moduleIndex].phase.id === phase.id);
                if (problems.length === 0) return null;
                return (
                  <section key={phase.id} className="phase" aria-labelledby={`stage-${phase.id}`}>
                    <header className="phase__head">
                      <div>
                        <p className="eyebrow">Stage {stage}</p>
                        <h3 id={`stage-${phase.id}`} className="phase__title">
                          After {phase.title}
                        </h3>
                        <p className="phase__desc">Practise these once the {phase.title.toLowerCase()} modules are done.</p>
                      </div>
                    </header>
                    <div className="step-list">
                      {problems.map((p) => (
                        <ProblemCard
                          key={p.id}
                          problem={p}
                          module={SD_MODULES[p.moduleIndex]}
                          scheduled={entry(p.id)}
                          done={completed.has(p.id)}
                          status={statusOf(p.id)}
                          isExpanded={expandedProblems.has(p.id)}
                          onToggleExpanded={toggleProblem}
                          onToggleDone={toggle}
                          onJumpToModule={jumpToModule}
                        />
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
