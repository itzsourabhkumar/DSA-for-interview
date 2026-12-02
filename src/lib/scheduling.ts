import { toDayNumber } from './dates';

export type RangeValidation = { ok: true; totalDays: number } | { ok: false; error: string };

export const MAX_RANGE_DAYS = 3 * 366;

/** Validates an inclusive ISO date range. Track-specific pace warnings live with the caller. */
export function validateRange(start: string, end: string): RangeValidation {
  if (!start || !end) {
    return { ok: false, error: 'Please choose both a start date and an end date.' };
  }
  const s = toDayNumber(start);
  const e = toDayNumber(end);
  if (s === null) return { ok: false, error: 'The start date is not a valid date.' };
  if (e === null) return { ok: false, error: 'The end date is not a valid date.' };
  if (e < s) return { ok: false, error: 'The end date must be on or after the start date.' };
  const totalDays = e - s + 1;
  if (totalDays > MAX_RANGE_DAYS) {
    return { ok: false, error: 'Please choose a range of 3 years or less.' };
  }
  return { ok: true, totalDays };
}
