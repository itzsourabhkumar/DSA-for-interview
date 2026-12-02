import type { ReactNode } from 'react';
import type { ItemFilter as QuestionFilter } from '../lib/status';

interface FilterToolbarProps {
  query: string;
  onQueryChange: (value: string) => void;
  filter: QuestionFilter;
  onFilterChange: (value: QuestionFilter) => void;
  counts: Record<QuestionFilter, number>;
  onExpandAll: () => void;
  onCollapseAll: () => void;
  /** Number of matching questions while filtering, or null when not filtering. */
  resultCount: number | null;
  searchPlaceholder?: string;
  /** Optional content placed at the start of the filter row (e.g. a view switch). */
  leading?: ReactNode;
}

const FILTERS: { id: QuestionFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'completed', label: 'Completed' },
  { id: 'overdue', label: 'Overdue' },
];

export function FilterToolbar({
  query,
  onQueryChange,
  filter,
  onFilterChange,
  counts,
  onExpandAll,
  onCollapseAll,
  resultCount,
  searchPlaceholder = 'Search questions or sub-topics…',
  leading,
}: FilterToolbarProps) {
  return (
    <div className="toolbar">
      <div className="toolbar__row">
        <div className="search">
          <svg className="search__icon" viewBox="0 0 20 20" aria-hidden="true">
            <path
              d="M8.5 3a5.5 5.5 0 0 1 4.38 8.83l3.65 3.64a.75.75 0 1 1-1.06 1.06l-3.64-3.65A5.5 5.5 0 1 1 8.5 3Zm0 1.5a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"
              fill="currentColor"
            />
          </svg>
          <input
            type="search"
            className="search__input"
            placeholder={searchPlaceholder}
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            aria-label={searchPlaceholder.replace(/…$/, '')}
          />
        </div>
        <div className="toolbar__buttons">
          <button type="button" className="btn btn--ghost btn--sm" onClick={onExpandAll} disabled={resultCount !== null}>
            Expand all
          </button>
          <button type="button" className="btn btn--ghost btn--sm" onClick={onCollapseAll} disabled={resultCount !== null}>
            Collapse all
          </button>
        </div>
      </div>

      <div className="toolbar__row">
        {leading}
        <div className="segmented" role="group" aria-label="Filter questions by status">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              className={`segmented__btn${filter === f.id ? ' is-active' : ''}`}
              aria-pressed={filter === f.id}
              onClick={() => onFilterChange(f.id)}
            >
              {f.label}
              <span className="segmented__count">{counts[f.id]}</span>
            </button>
          ))}
        </div>
        {resultCount !== null && (
          <p className="toolbar__result" aria-live="polite">
            {resultCount} match{resultCount === 1 ? '' : 'es'}
          </p>
        )}
      </div>
    </div>
  );
}
