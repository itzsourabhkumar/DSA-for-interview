import { PY_MODULES, type RawPyItem } from './data/curriculum';

export interface PyItem extends RawPyItem {
  id: string;
  moduleIndex: number;
  /** "3.2" style label */
  label: string;
}

export interface PyModule {
  id: string;
  index: number;
  title: string;
  goal: string;
  items: PyItem[];
}

export const PY_MODULE_LIST: PyModule[] = PY_MODULES.map((raw, index) => ({
  id: `pm${index + 1}`,
  index,
  title: raw.title,
  goal: raw.goal,
  items: raw.items.map((item, i) => ({
    ...item,
    id: `py.m${index + 1}.${i + 1}`,
    moduleIndex: index,
    label: `${index + 1}.${i + 1}`,
  })),
}));

/** All Python items in learning order. */
export const PY_ITEMS: PyItem[] = PY_MODULE_LIST.flatMap((m) => m.items);
export const PY_ITEM_BY_ID = new Map(PY_ITEMS.map((item) => [item.id, item]));
export const PY_TOTAL_MINUTES = PY_ITEMS.reduce((sum, item) => sum + item.minutes, 0);
