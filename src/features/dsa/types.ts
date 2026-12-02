export interface StepStats {
  done: number;
  total: number;
}

/** "Binary Search [1D, 2D Arrays, Search Space]" -> "Binary Search" */
export function shortStepTitle(title: string): string {
  return title.replace(/\s*\[.*\]\s*$/, '');
}
