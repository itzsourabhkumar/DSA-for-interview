import { useId } from 'react';
import { ProgressBar } from './ProgressBar';

export interface TopicProgressItem {
  key: string;
  /** Short label shown in the bubble (e.g. step number). */
  badge: string | number;
  name: string;
  done: number;
  total: number;
  current: boolean;
}

interface TopicProgressListProps {
  title: string;
  items: TopicProgressItem[];
  onJump: (key: string) => void;
}

export function TopicProgressList({ title, items, onJump }: TopicProgressListProps) {
  const titleId = useId();
  return (
    <section className="card panel" aria-labelledby={titleId}>
      <header className="panel__head">
        <h3 id={titleId} className="panel__title">
          {title}
        </h3>
      </header>
      <ol className="topic-progress">
        {items.map((item) => {
          const complete = item.total > 0 && item.done === item.total;
          return (
            <li key={item.key}>
              <button
                type="button"
                className={`topic-progress__item${item.current ? ' is-current' : ''}${complete ? ' is-complete' : ''}`}
                onClick={() => onJump(item.key)}
                aria-label={`${item.name}, ${item.done} of ${item.total} done${item.current ? ', current topic' : ''}. Jump to topic.`}
              >
                <span className="topic-progress__num" aria-hidden="true">
                  {complete ? '✓' : item.badge}
                </span>
                <span className="topic-progress__body">
                  <span className="topic-progress__row">
                    <span className="topic-progress__name">{item.name}</span>
                    <span className="topic-progress__count">
                      {item.done}/{item.total}
                    </span>
                  </span>
                  <ProgressBar
                    value={item.done}
                    max={item.total}
                    label={`${item.name} progress`}
                    size="sm"
                    tone={complete ? 'success' : 'brand'}
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
