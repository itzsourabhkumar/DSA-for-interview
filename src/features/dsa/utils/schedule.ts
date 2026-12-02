import { A2Z_SHEET } from '../data/a2zSheet';
import { estimateMinutes } from './estimates';

export interface Question {
  id: string;
  title: string;
  /** Position in the overall sheet order (0-based). */
  order: number;
  /** Estimated study time in minutes. */
  minutes: number;
  stepIndex: number;
  subStepIndex: number;
}

export interface SubStep {
  id: string;
  title: string;
  questions: Question[];
}

export interface Step {
  id: string;
  index: number;
  title: string;
  subSteps: SubStep[];
  questions: Question[];
}

/** Sheet with stable IDs, built once from the raw data. */
export const STEPS: Step[] = A2Z_SHEET.map((rawStep, stepIndex) => {
  const subSteps: SubStep[] = rawStep.subSteps.map((rawSub, subStepIndex) => ({
    id: `s${stepIndex + 1}.${subStepIndex + 1}`,
    title: rawSub.title,
    questions: rawSub.questions.map((title, qIndex) => ({
      id: `s${stepIndex + 1}.${subStepIndex + 1}.${qIndex + 1}`,
      title,
      order: -1, // filled below
      minutes: estimateMinutes(stepIndex, subStepIndex, title),
      stepIndex,
      subStepIndex,
    })),
  }));
  return {
    id: `s${stepIndex + 1}`,
    index: stepIndex,
    title: rawStep.title,
    subSteps,
    questions: subSteps.flatMap((s) => s.questions),
  };
});

export const ALL_QUESTIONS: Question[] = STEPS.flatMap((s) => s.questions);
ALL_QUESTIONS.forEach((q, i) => {
  q.order = i;
});

export const TOTAL_QUESTIONS = ALL_QUESTIONS.length;

export const DSA_TOTAL_MINUTES = ALL_QUESTIONS.reduce((sum, q) => sum + q.minutes, 0);
