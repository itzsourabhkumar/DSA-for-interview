import { ALL_QUESTIONS, STEPS } from '../dsa/utils/schedule';
import { shortStepTitle } from '../dsa/types';
import { PY_ITEMS, PY_MODULE_LIST } from '../python/schedule';
import { SD_ITEMS, SD_MODULES, sdItemTitle } from '../system-design/schedule';

/** Learning tracks in priority order: DSA first, then Python, then System Design. */
export type TrackId = 'dsa' | 'python' | 'sd';
export const TRACKS: TrackId[] = ['dsa', 'python', 'sd'];

export const TRACK_LABEL: Record<TrackId, string> = { dsa: 'DSA', python: 'Python', sd: 'System Design' };
export const TRACK_SHORT: Record<TrackId, string> = { dsa: 'DSA', python: 'PY', sd: 'SD' };
export const TRACK_HASH: Record<TrackId, string> = { dsa: '#/dsa', python: '#/python', sd: '#/system-design' };

export interface CatalogTask {
  id: string;
  track: TrackId;
  title: string;
  /** Where the task lives, e.g. "Step 3: Arrays" or "Module 2: Core Data Structures". */
  context: string;
  minutes: number;
  /** Position within its track (0-based). */
  order: number;
}

const dsaTasks: CatalogTask[] = ALL_QUESTIONS.map((q) => ({
  id: q.id,
  track: 'dsa',
  title: q.title,
  context: `Step ${q.stepIndex + 1}: ${shortStepTitle(STEPS[q.stepIndex].title)}`,
  minutes: q.minutes,
  order: q.order,
}));

const pyTasks: CatalogTask[] = PY_ITEMS.map((item, order) => ({
  id: item.id,
  track: 'python',
  title: item.title,
  context: `Module ${item.moduleIndex + 1}: ${PY_MODULE_LIST[item.moduleIndex].title}`,
  minutes: item.minutes,
  order,
}));

const sdTasks: CatalogTask[] = SD_ITEMS.map((item, order) => ({
  id: item.id,
  track: 'sd',
  title: sdItemTitle(item),
  context:
    item.kind === 'problem'
      ? `Interview problem · ${item.problem.difficulty}`
      : `Module ${item.moduleIndex + 1}: ${SD_MODULES[item.moduleIndex].title}`,
  minutes: item.minutes,
  order,
}));

export const TASKS_BY_TRACK: Record<TrackId, CatalogTask[]> = { dsa: dsaTasks, python: pyTasks, sd: sdTasks };
export const ALL_TASKS: CatalogTask[] = [...dsaTasks, ...pyTasks, ...sdTasks];
export const TASK_BY_ID = new Map(ALL_TASKS.map((t) => [t.id, t]));

export const TRACK_TOTAL_MINUTES: Record<TrackId, number> = {
  dsa: dsaTasks.reduce((s, t) => s + t.minutes, 0),
  python: pyTasks.reduce((s, t) => s + t.minutes, 0),
  sd: sdTasks.reduce((s, t) => s + t.minutes, 0),
};

/** Something whose date can be edited: a single task or a group (module, step, sub-step). */
export interface RescheduleTarget {
  track: TrackId;
  /** e.g. "Step 3: Solve Problems on Arrays" or "Two Sum". */
  label: string;
  kind: 'task' | 'module' | 'submodule';
  /** Tasks in the target, in track order; the first one receives the date. */
  taskIds: string[];
}

export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${Math.round(minutes)} min`;
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  return m ? `${h} h ${m} min` : `${h} h`;
}

export function formatHours(minutes: number): string {
  const h = minutes / 60;
  return `${h >= 100 ? Math.round(h) : Math.round(h * 10) / 10} h`;
}
