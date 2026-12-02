import { describe, expect, it } from 'vitest';
import { activityFromDates, computeStreak, nextMilestone, streakMessage } from './streak';

const streak = (dates: string[], today: string) => computeStreak(activityFromDates(dates), today);

describe('computeStreak', () => {
  it('is zero with no activity', () => {
    const s = streak([], '2026-12-02');
    expect(s).toMatchObject({ current: 0, longest: 0, activeToday: false, atRisk: false });
  });

  it('counts consecutive days ending today', () => {
    const s = streak(['2026-12-01', '2026-12-02', '2026-12-03'], '2026-12-03');
    expect(s.current).toBe(3);
    expect(s.activeToday).toBe(true);
    expect(s.atRisk).toBe(false);
  });

  it('keeps the streak alive (at risk) until today ends', () => {
    const s = streak(['2026-12-01', '2026-12-02'], '2026-12-03');
    expect(s.current).toBe(2);
    expect(s.activeToday).toBe(false);
    expect(s.atRisk).toBe(true);
  });

  it('breaks after a missed day but keeps the longest streak', () => {
    const s = streak(['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-05'], '2026-12-07');
    expect(s.current).toBe(0);
    expect(s.longest).toBe(3);
    expect(s.longestEnd).toBe('2026-12-03');
  });

  it('counts several completions on one day as a single day', () => {
    const s = streak(['2026-12-02', '2026-12-02', '2026-12-02', '2026-12-03'], '2026-12-03');
    expect(s.current).toBe(2);
    expect(s.totalActiveDays).toBe(2);
    expect(s.activity.get('2026-12-02')).toBe(3);
  });

  it('continues across a month boundary', () => {
    expect(streak(['2027-01-30', '2027-01-31', '2027-02-01'], '2027-02-01').current).toBe(3);
    expect(streak(['2027-02-27', '2027-02-28', '2027-03-01'], '2027-03-01').current).toBe(3);
  });

  it('continues across a year boundary', () => {
    expect(streak(['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02'], '2027-01-02').current).toBe(4);
  });

  it('handles leap days', () => {
    expect(streak(['2028-02-28', '2028-02-29', '2028-03-01'], '2028-03-01').current).toBe(3);
    // 2027 is not a leap year: Feb 28 → Mar 1 is consecutive.
    expect(streak(['2027-02-28', '2027-03-01'], '2027-03-01').current).toBe(2);
  });

  it('ignores future and invalid dates', () => {
    const s = streak(['2026-12-02', '2026-12-09', 'not-a-date', '2027-02-30'], '2026-12-02');
    expect(s.current).toBe(1);
    expect(s.totalActiveDays).toBe(1);
  });

  it('picks the most recent of equally long runs', () => {
    const s = streak(['2026-11-01', '2026-11-02', '2026-11-10', '2026-11-11'], '2026-12-01');
    expect(s.longest).toBe(2);
    expect(s.longestEnd).toBe('2026-11-11');
  });
});

describe('messages and milestones', () => {
  it('finds the next milestone', () => {
    expect(nextMilestone(0)).toBe(3);
    expect(nextMilestone(7)).toBe(14);
    expect(nextMilestone(1000)).toBeNull();
  });

  it('celebrates a new personal record', () => {
    const s = streak(['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04'], '2026-12-04');
    expect(s.previousLongest).toBe(0);
    expect(streakMessage(s, 4)).toMatch(/New personal record/);
    expect(streakMessage(s, 10)).not.toMatch(/record/);
  });

  it('does not call a streak a record when an earlier run was longer', () => {
    const s = streak(
      ['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-04', '2026-12-01', '2026-12-02'],
      '2026-12-02',
    );
    expect(s.current).toBe(2);
    expect(s.previousLongest).toBe(4);
    expect(streakMessage(s, 4)).not.toMatch(/record/);
  });

  it('nudges when the streak is at risk', () => {
    const s = streak(['2026-12-01'], '2026-12-02');
    expect(streakMessage(s, 1)).toMatch(/keep it alive/);
  });
});
