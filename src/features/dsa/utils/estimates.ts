/**
 * Study-time estimates (minutes) for Striver's A2Z sheet.
 *
 * The sheet itself has no durations, so these are first-pass estimates per
 * sub-step, based on the typical difficulty of its problems for someone solving,
 * reviewing and noting each one. Theory / introduction items take less time.
 * Indexes are 0-based: SUBSTEP_MINUTES[step][subStep].
 */
const SUBSTEP_MINUTES: number[][] = [
  [15, 90, 45, 15, 15, 20], // 1  Basics: language, patterns, STL, maths, recursion, hashing
  [25, 35], //                 2  Sorting I, II
  [20, 35, 50], //             3  Arrays easy, medium, hard
  [25, 40, 35], //             4  Binary search 1D, on answers, 2D
  [20, 35], //                 5  Strings easy, medium
  [15, 15, 30, 30, 45], //     6  Linked list
  [30, 35, 50], //             7  Recursion
  [15, 25, 25], //             8  Bit manipulation
  [20, 25, 40, 45], //         9  Stack & queues
  [35, 50], //                 10 Sliding window & two pointers
  [25, 35, 45], //             11 Heaps
  [20, 35], //                 12 Greedy
  [20, 30, 45], //             13 Binary trees
  [15, 35], //                 14 BST
  [20, 35, 35, 45, 45, 50], // 15 Graphs
  [20, 30, 35, 40, 45, 35, 40, 50, 45], // 16 DP
  [30, 45], //                 17 Tries
  [50], //                     18 Strings (hard)
];

const THEORY = /\b(theory|introduction|intro|representation|what are|learn all patterns|why priority)\b/i;

export function estimateMinutes(stepIndex: number, subStepIndex: number, title: string): number {
  const base = SUBSTEP_MINUTES[stepIndex]?.[subStepIndex] ?? 30;
  if (THEORY.test(title)) return Math.min(base, 20);
  return base;
}
