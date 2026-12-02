import { MODULES, PHASES, type Phase, type RawLesson } from './data/roadmap';
import { PROBLEMS, type RawProblem } from './data/problems';

export interface Lesson extends RawLesson {
  id: string;
  /** Estimated study time in minutes. */
  minutes: number;
  moduleIndex: number;
  /** "3.2" style label */
  label: string;
}

export interface Problem extends RawProblem {
  id: string;
  /** Estimated study time in minutes (split into sessions by the scheduler). */
  minutes: number;
  /** 0-based index of the prerequisite module. */
  moduleIndex: number;
  /** 1-based position among problems, in learning order. */
  number: number;
}

export interface Module {
  id: string;
  index: number;
  title: string;
  goal: string;
  phase: Phase;
  lessons: Lesson[];
  /** Interview problems unlocked right after this module. */
  problems: Problem[];
}

export type SdItem =
  | { kind: 'lesson'; id: string; minutes: number; moduleIndex: number; lesson: Lesson }
  | { kind: 'problem'; id: string; minutes: number; moduleIndex: number; problem: Problem };

const PROBLEM_MINUTES: Record<RawProblem['difficulty'], number> = { Easy: 90, Medium: 120, Hard: 150 };

function lessonMinutes(title: string, keyPoints: number): number {
  if (/mock interview/i.test(title)) return 75;
  if (/final revision|case study/i.test(title)) return 60;
  return keyPoints > 3 ? 40 : 35;
}

const problemsByModule = new Map<number, RawProblem[]>();
for (const p of PROBLEMS) {
  const idx = Math.min(Math.max(p.afterModule, 1), MODULES.length) - 1;
  problemsByModule.set(idx, [...(problemsByModule.get(idx) ?? []), p]);
}

let problemCounter = 0;
export const SD_MODULES: Module[] = MODULES.map((raw, index) => {
  const phase = PHASES.find((p) => p.id === raw.phaseId) ?? PHASES[0];
  return {
    id: `m${index + 1}`,
    index,
    title: raw.title,
    goal: raw.goal,
    phase,
    lessons: raw.lessons.map((lesson, i) => ({
      ...lesson,
      id: `sd.m${index + 1}.${i + 1}`,
      minutes: lessonMinutes(lesson.title, lesson.keyPoints.length),
      moduleIndex: index,
      label: `${index + 1}.${i + 1}`,
    })),
    problems: (problemsByModule.get(index) ?? []).map((p) => ({
      ...p,
      id: `sd.p.${p.slug}`,
      minutes: PROBLEM_MINUTES[p.difficulty],
      moduleIndex: index,
      number: ++problemCounter,
    })),
  };
});

export const SD_LESSONS: Lesson[] = SD_MODULES.flatMap((m) => m.lessons);
export const SD_PROBLEMS: Problem[] = SD_MODULES.flatMap((m) => m.problems);

/** Full learning sequence: each module's lessons, followed by the problems it unlocks. */
export const SD_ITEMS: SdItem[] = SD_MODULES.flatMap((m) => [
  ...m.lessons.map((lesson): SdItem => ({ kind: 'lesson', id: lesson.id, minutes: lesson.minutes, moduleIndex: m.index, lesson })),
  ...m.problems.map((problem): SdItem => ({ kind: 'problem', id: problem.id, minutes: problem.minutes, moduleIndex: m.index, problem })),
]);

export const SD_ITEM_BY_ID = new Map(SD_ITEMS.map((item) => [item.id, item]));

export const SD_TOTAL_MINUTES = SD_ITEMS.reduce((sum, item) => sum + item.minutes, 0);

export function sdItemTitle(item: SdItem): string {
  return item.kind === 'lesson' ? item.lesson.title : item.problem.title;
}
