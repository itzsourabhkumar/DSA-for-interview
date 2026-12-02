/**
 * Calendar-date helpers.
 *
 * All dates are handled as ISO calendar strings ("YYYY-MM-DD") and converted to
 * an integer "day number" (days since 1970-01-01, UTC) for arithmetic. Working
 * in UTC day numbers avoids timezone / DST drift that plain `Date` math causes.
 */

const MS_PER_DAY = 86_400_000;
const ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Returns the UTC day number for an ISO date string, or null if invalid. */
export function toDayNumber(iso: string): number | null {
  const match = ISO_DATE_RE.exec(iso);
  if (!match) return null;
  const [, y, m, d] = match.map(Number);
  const ms = Date.UTC(y, m - 1, d);
  const check = new Date(ms);
  // Reject roll-overs such as 2027-02-31.
  if (check.getUTCFullYear() !== y || check.getUTCMonth() !== m - 1 || check.getUTCDate() !== d) {
    return null;
  }
  return Math.floor(ms / MS_PER_DAY);
}

export function fromDayNumber(day: number): string {
  return new Date(day * MS_PER_DAY).toISOString().slice(0, 10);
}

export function isValidIsoDate(iso: string): boolean {
  return toDayNumber(iso) !== null;
}

/** Today's date in the user's local timezone, as an ISO string. */
export function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Number of calendar days from `a` to `b` (b - a). */
export function diffDays(a: string, b: string): number {
  const da = toDayNumber(a);
  const db = toDayNumber(b);
  if (da === null || db === null) return NaN;
  return db - da;
}

const shortFmt = new Intl.DateTimeFormat(undefined, { day: '2-digit', month: 'short', timeZone: 'UTC' });
const longFmt = new Intl.DateTimeFormat(undefined, {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});
const weekdayFmt = new Intl.DateTimeFormat(undefined, {
  weekday: 'long',
  day: '2-digit',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

function toUtcDate(iso: string): Date | null {
  const day = toDayNumber(iso);
  return day === null ? null : new Date(day * MS_PER_DAY);
}

/** "02 Dec" */
export function formatShort(iso: string): string {
  const date = toUtcDate(iso);
  return date ? shortFmt.format(date) : '—';
}

/** "02 Dec 2026" */
export function formatLong(iso: string): string {
  const date = toUtcDate(iso);
  return date ? longFmt.format(date) : '—';
}

/** "Wednesday, 02 December 2026" */
export function formatWithWeekday(iso: string): string {
  const date = toUtcDate(iso);
  return date ? weekdayFmt.format(date) : '—';
}
