import { describe, expect, it } from 'vitest';
import { fromDayNumber, toDayNumber } from './dates';
import {
  MIN_SESSION_MINUTES,
  computeSchedule,
  diffSchedules,
  requiredEndDate,
  type ScheduleInput,
  type SchedTask,
} from './scheduler';

const tasks = (track: string, n: number, minutes: number | ((i: number) => number)): SchedTask[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `${track}-${i}`,
    track,
    minutes: typeof minutes === 'number' ? minutes : minutes(i),
  }));

// 2026-12-02 is a Wednesday. Sun..Sat availability: weekends 240, weekdays 90.
const base = (): ScheduleInput => ({
  start: '2026-12-02',
  end: '2027-03-02',
  availability: [240, 90, 90, 90, 90, 90, 240],
  bufferPct: 10,
  tracks: [
    { id: 'dsa', share: 60, tasks: tasks('dsa', 300, (i) => [15, 20, 35, 50][i % 4]) },
    { id: 'py', share: 25, tasks: tasks('py', 80, (i) => [30, 45, 60, 180][i % 4]) },
    { id: 'sd', share: 15, tasks: tasks('sd', 60, (i) => (i % 5 === 4 ? 150 : 35)) },
  ],
});

describe('computeSchedule', () => {
  it('never plans more than the available minutes on any day', () => {
    const r = computeSchedule(base());
    expect(r.days.size).toBeGreaterThan(0);
    for (const day of r.days.values()) {
      expect(day.planned).toBeLessThanOrEqual(day.available);
      const weekday = new Date(`${day.date}T00:00:00Z`).getUTCDay();
      expect(day.available).toBe(weekday === 0 || weekday === 6 ? 240 : 90);
      // The revision buffer (10%) stays free.
      expect(day.planned).toBeLessThanOrEqual(day.available * 0.9);
    }
  });

  it('keeps every task in order within its track and drops nothing', () => {
    const input = base();
    const r = computeSchedule(input);
    for (const track of input.tracks) {
      let prevDate = '';
      for (const t of track.tasks) {
        const s = r.tasks.get(t.id);
        expect(s, t.id).toBeDefined();
        expect(s!.start >= prevDate).toBe(true);
        expect(s!.sessions.reduce((a, x) => a + x.minutes, 0)).toBe(t.minutes);
        prevDate = s!.date;
      }
      expect(r.tracks[track.id].unscheduled).toBe(0);
    }
  });

  it('allocates time roughly by priority share', () => {
    const r = computeSchedule(base());
    const totals: Record<string, number> = { dsa: 0, py: 0, sd: 0 };
    const cutoff = '2026-12-30';
    for (const day of r.days.values()) {
      if (day.date >= cutoff) continue;
      for (const [track, m] of Object.entries(day.byTrack)) totals[track] += m;
    }
    const sum = totals.dsa + totals.py + totals.sd;
    expect(totals.dsa / sum).toBeGreaterThan(0.55);
    expect(totals.dsa / sum).toBeLessThan(0.65);
    expect(totals.py / sum).toBeGreaterThan(0.2);
    expect(totals.py / sum).toBeLessThan(0.3);
    expect(totals.sd / sum).toBeGreaterThan(0.1);
    expect(totals.sd / sum).toBeLessThan(0.2);
  });

  it('splits long tasks into sessions of at least the minimum length', () => {
    const r = computeSchedule(base());
    const big = r.tasks.get('py-3')!; // 180 minutes, Python weekday budget ~20
    expect(big.sessions.length).toBeGreaterThan(1);
    for (const s of big.sessions) expect(s.minutes).toBeGreaterThanOrEqual(MIN_SESSION_MINUTES);
    for (const day of r.days.values()) {
      for (const s of day.sessions) expect(s.minutes).toBeGreaterThanOrEqual(Math.min(MIN_SESSION_MINUTES, 15));
    }
  });

  it('uses weekends for longer sessions', () => {
    const r = computeSchedule(base());
    const sat = r.days.get('2026-12-05')!;
    const wed = r.days.get('2026-12-02')!;
    expect(sat.planned).toBeGreaterThan(wed.planned * 2);
  });

  it('anchors move only the anchored task and later tasks of the same track', () => {
    const input = base();
    const before = computeSchedule(input);
    const after = computeSchedule({ ...input, anchors: { 'dsa-40': '2027-01-04' } });

    for (let i = 0; i < 40; i++) expect(after.tasks.get(`dsa-${i}`)).toEqual(before.tasks.get(`dsa-${i}`));
    expect(after.tasks.get('dsa-40')!.start).toBe('2027-01-04');
    for (let i = 41; i < 300; i++) {
      expect(after.tasks.get(`dsa-${i}`)!.start >= after.tasks.get(`dsa-${i - 1}`)!.date).toBe(true);
    }
    // Other tracks are untouched within the plan range. (Past the end date, work that is
    // only projected can shift because a track's share is redistributed when another
    // track finishes; that is covered by the next test.)
    for (const [id, b] of before.tasks) {
      if (id.startsWith('dsa') || b.date > input.end) continue;
      expect(after.tasks.get(id)).toEqual(b);
    }
    const diff = diffSchedules(before, after, ['dsa', 'py', 'sd']);
    expect(diff.dsa.moved).toBeGreaterThan(0);
  });

  it('other tracks are fully isolated when no track finishes', () => {
    const input = { ...base(), end: '2027-12-31' };
    input.tracks = input.tracks.map((t) => ({ ...t, tasks: t.tasks.slice(0, 10) }));
    input.tracks[0] = { ...input.tracks[0], tasks: tasks('dsa', 2000, 30) }; // DSA never finishes early
    const before = computeSchedule({ ...input, tracks: input.tracks.map((t) => ({ ...t })) });
    const after = computeSchedule({ ...input, anchors: { 'dsa-5': '2027-01-20' } });
    const diff = diffSchedules(before, after, ['dsa', 'py', 'sd']);
    expect(diff.py.moved).toBe(0);
    expect(diff.sd.moved).toBe(0);
  });

  it('an anchor earlier than the natural position cannot reorder tasks', () => {
    const input = base();
    const before = computeSchedule(input);
    const natural = before.tasks.get('dsa-100')!.start;
    const after = computeSchedule({ ...input, anchors: { 'dsa-100': '2026-12-03' } });
    expect(after.tasks.get('dsa-100')!.start).toBe(natural);
  });

  it('frozen tasks keep their sessions and consume their track budget', () => {
    const input = base();
    const frozen = { 'dsa-5': [{ date: '2026-12-02', minutes: 20 }] };
    const r = computeSchedule({ ...input, frozen });
    const t = r.tasks.get('dsa-5')!;
    expect(t.frozen).toBe(true);
    expect(t.sessions).toEqual(frozen['dsa-5']);
    const day = r.days.get('2026-12-02')!;
    expect(day.byTrack.dsa).toBeLessThanOrEqual(Math.floor(90 * 0.9 * 0.6));
  });

  it('resumeFrom keeps pending work out of earlier days', () => {
    const r = computeSchedule({ ...base(), resumeFrom: { dsa: '2026-12-10' } });
    for (const t of base().tracks[0].tasks) expect(r.tasks.get(t.id)!.start >= '2026-12-10').toBe(true);
    expect(r.tasks.get('py-0')!.start).toBe('2026-12-02');
  });

  it('flags work that does not fit before the end date instead of dropping it', () => {
    const r = computeSchedule({ ...base(), end: '2026-12-20' });
    expect(r.tracks.dsa.beyondEnd).toBeGreaterThan(0);
    expect(r.tracks.dsa.unscheduled).toBe(0);
    const required = requiredEndDate(r)!;
    expect(required > '2026-12-20').toBe(true);
    const longer = computeSchedule({ ...base(), end: required });
    for (const t of Object.values(longer.tracks)) expect(t.beyondEnd).toBe(0);
  });

  it('redistributes a finished track’s share to the remaining tracks', () => {
    const input = base();
    input.tracks[2] = { id: 'sd', share: 15, tasks: tasks('sd', 2, 20) };
    const r = computeSchedule(input);
    const sdFinish = toDayNumber(r.tracks.sd.finish!)!;
    const laterWeekday = [...r.days.values()].find((d) => {
      const n = toDayNumber(d.date)!;
      const wd = new Date(`${d.date}T00:00:00Z`).getUTCDay();
      return n > sdFinish + 1 && wd >= 1 && wd <= 5;
    })!;
    expect(laterWeekday.byTrack.sd ?? 0).toBe(0);
    expect(laterWeekday.planned).toBeGreaterThan(Math.floor(90 * 0.9 * 0.85) - MIN_SESSION_MINUTES * 2);
  });

  it('handles a week with no study time without hanging', () => {
    const r = computeSchedule({ ...base(), availability: [0, 0, 0, 0, 0, 0, 0] });
    expect(r.tracks.dsa.unscheduled).toBe(300);
    expect(requiredEndDate(r)).toBeNull();
  });

  it('works across month and year boundaries', () => {
    const r = computeSchedule({ ...base(), start: '2026-12-30', end: '2027-01-03' });
    const dates = [...r.days.keys()].sort();
    expect(dates.slice(0, 5)).toEqual(['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03']);
    expect(fromDayNumber(toDayNumber('2027-01-01')!)).toBe('2027-01-01');
  });
});
