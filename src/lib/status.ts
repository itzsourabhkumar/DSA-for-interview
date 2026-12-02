import type { ScheduledTask } from './scheduler';

export type ItemStatus = 'done' | 'overdue' | 'today' | 'beyond' | 'upcoming';

export type ItemFilter = 'all' | 'pending' | 'completed' | 'overdue';

/**
 * Status of a task given its schedule entry.
 * - today: it has a study session today (a long task may span several days)
 * - overdue: its last session (due date) is before today and it is not done
 * - beyond: it is projected after the plan's end date (doesn't fit)
 */
export function getItemStatus(done: boolean, scheduled: ScheduledTask | undefined, today: string): ItemStatus {
  if (done) return 'done';
  if (!scheduled) return 'beyond';
  if (scheduled.date < today) return 'overdue';
  if (scheduled.sessions.some((s) => s.date === today)) return 'today';
  if (scheduled.beyondEnd) return 'beyond';
  return 'upcoming';
}

export function matchesFilter(filter: ItemFilter, status: ItemStatus): boolean {
  switch (filter) {
    case 'all':
      return true;
    case 'pending':
      return status !== 'done';
    case 'completed':
      return status === 'done';
    case 'overdue':
      return status === 'overdue';
  }
}

export const STATUS_LABEL: Record<ItemStatus, string> = {
  done: 'Completed',
  overdue: 'Overdue',
  today: 'Due today',
  beyond: 'After end date',
  upcoming: 'Pending',
};
