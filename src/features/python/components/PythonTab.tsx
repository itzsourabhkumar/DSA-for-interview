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
import { PY_ITEM_BY_ID, PY_ITEMS, PY_MODULE_LIST, PY_TOTAL_MINUTES } from '../schedule';
import { PyModuleSection } from './PyModuleSection';

const SEARCH_INDEX = new Map(
  PY_ITEMS.map((i) => [i.id, `${i.title} ${i.objective} ${i.difficulty} ${i.kind}`.toLowerCase()]),
);

export function PythonTab() {
  const { progress, entry, statusOf, nextPending } = useTrackView('python');
  const { completed, toggle, reset } = progress;
  const confirm = useConfirm();

  const currentModuleIndex = nextPending ? (PY_ITEM_BY_ID.get(nextPending.id)?.moduleIndex ?? -1) : -1;

  const moduleStats = useMemo(
    () =>
      PY_MODULE_LIST.map((m) => ({
        total: m.items.length,
        done: m.items.filter((i) => completed.has(i.id)).length,
      })),
    [completed],
  );

  const [expanded, setExpanded] = useState<Set<number>>(() => new Set([Math.max(currentModuleIndex, 0)]));
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<ItemFilter>('all');
  const normalizedQuery = query.trim().toLowerCase();
  const isFiltering = normalizedQuery !== '' || filter !== 'all';

  const visibleIds = useMemo(() => {
    if (!isFiltering) return null;
    const ids = new Set<string>();
    for (const item of PY_ITEMS) {
      if (!matchesFilter(filter, statusOf(item.id))) continue;
      if (normalizedQuery && !SEARCH_INDEX.get(item.id)!.includes(normalizedQuery)) continue;
      ids.add(item.id);
    }
    return ids;
  }, [isFiltering, filter, statusOf, normalizedQuery]);

  const counts = useMemo(() => {
    const result: Record<ItemFilter, number> = { all: 0, pending: 0, completed: 0, overdue: 0 };
    for (const item of PY_ITEMS) {
      const status = statusOf(item.id);
      for (const f of ['all', 'pending', 'completed', 'overdue'] as const) if (matchesFilter(f, status)) result[f]++;
    }
    return result;
  }, [statusOf]);

  const toggleModule = useCallback((index: number) => {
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
  const scrollTo = (id: string) =>
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));

  const jumpToModule = (index: number) => {
    clearFilters();
    setExpanded((prev) => new Set(prev).add(index));
    scrollTo(`py-module-${PY_MODULE_LIST[index].id}`);
  };

  const showOverdue = () => {
    setQuery('');
    setFilter('overdue');
    scrollTo('py-content');
  };

  const onResetProgress = async () => {
    const ok = await confirm({
      title: 'Reset Python progress?',
      message: 'Every Python topic, exercise and project will be marked as pending. Your schedule and other tracks are not affected.',
      confirmLabel: 'Yes, reset progress',
      cancelLabel: 'No, keep progress',
      tone: 'danger',
    });
    if (ok) reset();
  };

  const visibleModules = PY_MODULE_LIST.filter((m) => !visibleIds || m.items.some((i) => visibleIds.has(i.id)));
  const lessons = PY_ITEMS.filter((i) => i.kind === 'lesson');
  const practice = PY_ITEMS.filter((i) => i.kind !== 'lesson');
  const currentModule = currentModuleIndex >= 0 ? PY_MODULE_LIST[currentModuleIndex] : null;

  return (
    <div className="dsa">
      <TrackOverview
        track="python"
        eyebrow="Learning roadmap"
        title="Python: beginner to AI engineering"
        stats={[
          {
            label: 'Topics',
            value: (
              <>
                {lessons.filter((i) => completed.has(i.id)).length}
                <small> / {lessons.length}</small>
              </>
            ),
          },
          {
            label: 'Exercises & projects',
            value: (
              <>
                {practice.filter((i) => completed.has(i.id)).length}
                <small> / {practice.length}</small>
              </>
            ),
          },
          { label: 'Completed', value: completed.size, tone: 'success' },
          { label: 'Pending', value: PY_ITEMS.length - completed.size, tone: 'warning' },
          { label: 'Total study time', value: formatHours(PY_TOTAL_MINUTES) },
        ]}
        currentLabel="Current module"
        current={currentModule ? `Module ${currentModule.index + 1}: ${currentModule.title}` : null}
        doneMessage="Roadmap complete! Every Python topic and project is done."
        note="Core Python comes first; frameworks such as LangChain and LlamaIndex only appear after their prerequisites (Module 11)."
      />

      <div className="dsa-layout">
        <aside className="dsa-layout__aside" aria-label="Python plan tools">
          <TrackTodayPanel track="python" onShowOverdue={showOverdue} />
          <ScheduleControls
            actions={
              <button
                type="button"
                className="btn btn--danger-ghost btn--sm"
                onClick={onResetProgress}
                disabled={completed.size === 0}
              >
                Reset Python progress…
              </button>
            }
          />
          <TopicProgressList
            title="Module progress"
            items={PY_MODULE_LIST.map((m) => ({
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

        <section className="dsa-layout__main" id="py-content" aria-label="Python roadmap">
          <FilterToolbar
            query={query}
            onQueryChange={setQuery}
            filter={filter}
            onFilterChange={setFilter}
            counts={counts}
            onExpandAll={() => setExpanded(new Set(PY_MODULE_LIST.map((m) => m.index)))}
            onCollapseAll={() => setExpanded(new Set())}
            resultCount={visibleIds ? visibleIds.size : null}
            searchPlaceholder="Search Python topics, projects or levels…"
          />

          {visibleModules.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state__title">Nothing matches</p>
              <p className="empty-state__text">
                {filter === 'overdue' && !normalizedQuery
                  ? "You're all caught up. Nothing is overdue."
                  : filter === 'completed' && !normalizedQuery
                    ? 'Nothing completed yet. Tick a topic once you have studied it.'
                    : 'Try a different search term or filter.'}
              </p>
              <button type="button" className="btn btn--secondary" onClick={clearFilters}>
                Clear filters
              </button>
            </div>
          ) : (
            <div className="step-list">
              {visibleModules.map((m) => (
                <PyModuleSection
                  key={m.id}
                  module={m}
                  stats={moduleStats[m.index]}
                  isExpanded={isFiltering || expanded.has(m.index)}
                  isCurrent={m.index === currentModuleIndex}
                  canCollapse={!isFiltering}
                  onToggle={toggleModule}
                  visibleIds={visibleIds}
                  entry={entry}
                  statusOf={statusOf}
                  completed={completed}
                  onToggleItem={toggle}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
