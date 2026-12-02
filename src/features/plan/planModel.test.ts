import { describe, expect, it } from 'vitest';
import { TASKS_BY_TRACK } from './catalog';
import {
  DEFAULT_CORE,
  defaultSettings,
  parseCompletion,
  parseSettings,
  scheduleFor,
  validateCore,
  withAnchor,
  withCatchUp,
  withCoreChange,
  withReset,
  type ChangeContext,
} from './planModel';

const ctx = (today: string, completedAt: [string, string][] = [], settings = defaultSettings()): ChangeContext => ({
  today,
  completedAt: new Map(completedAt),
  current: scheduleFor(settings),
});

describe('defaults', () => {
  it('uses the configured default range and a realistic weekly budget', () => {
    const s = defaultSettings();
    expect(s.startDate).toBe('2026-12-02');
    expect(s.endDate).toBe('2027-03-02');
    expect(s.availability).toEqual({ weekday: 90, saturday: 240, sunday: 240 });
    expect(s.shares).toEqual({ dsa: 60, python: 25, sd: 15 });
    expect(validateCore(s)).toEqual([]);
  });

  it('schedules the first DSA, Python and System Design tasks on the start date', () => {
    const r = scheduleFor(defaultSettings());
    expect(r.tasks.get(TASKS_BY_TRACK.dsa[0].id)!.start).toBe('2026-12-02');
    expect(r.tasks.get(TASKS_BY_TRACK.python[0].id)!.start).toBe('2026-12-02');
    expect(r.tasks.get(TASKS_BY_TRACK.sd[0].id)!.start).toBe('2026-12-02');
    for (const day of r.days.values()) expect(day.planned).toBeLessThanOrEqual(day.available);
  });
});

describe('validation', () => {
  it('rejects bad ranges, shares and availability', () => {
    expect(validateCore({ ...DEFAULT_CORE, endDate: '2026-11-01' })).toHaveLength(1);
    expect(validateCore({ ...DEFAULT_CORE, shares: { dsa: 60, python: 30, sd: 15 } })[0]).toMatch(/100%/);
    expect(validateCore({ ...DEFAULT_CORE, availability: { weekday: 0, saturday: 0, sunday: 0 } })[0]).toMatch(
      /study time/,
    );
  });
});

describe('persistence', () => {
  it('round-trips v2 settings', () => {
    const s = withAnchor(defaultSettings(), 's3.1.1', '2026-12-20');
    expect(parseSettings(JSON.parse(JSON.stringify(s)))).toEqual(s);
  });

  it('migrates v1 plan dates and the first-version DSA key', () => {
    expect(parseSettings({ version: 1, startDate: '2027-01-01', endDate: '2027-05-01' })).toMatchObject({
      startDate: '2027-01-01',
      endDate: '2027-05-01',
      shares: DEFAULT_CORE.shares,
    });
    expect(
      parseSettings(undefined, [undefined, { version: 1, startDate: '2027-02-01', endDate: '2027-06-01', completed: [] }]),
    ).toMatchObject({ startDate: '2027-02-01', endDate: '2027-06-01' });
  });

  it('falls back to defaults for corrupt data and drops unknown ids', () => {
    expect(parseSettings('garbage')).toEqual(defaultSettings());
    const s = parseSettings({ ...defaultSettings(), anchors: { nope: '2027-01-01', 's1.1.1': 'bad' } });
    expect(s.anchors).toEqual({});
    expect(parseSettings({ ...defaultSettings(), shares: { dsa: 90, python: 90, sd: 90 } }).shares).toEqual(
      DEFAULT_CORE.shares,
    );
  });

  it('reads v1 (array) and v2 (map) completion data', () => {
    const known = new Set(['a', 'b', 'c']);
    expect([...parseCompletion({ version: 1, completed: ['a', 'x'] }, known)]).toEqual([['a', '']]);
    expect([...parseCompletion({ version: 2, completed: { a: '2026-12-02', b: 'oops', x: '2026-12-02' } }, known)]).toEqual([
      ['a', '2026-12-02'],
      ['b', ''],
    ]);
  });
});

describe('change operations', () => {
  it('a module date edit moves only that track from the edited task on', () => {
    const before = scheduleFor(defaultSettings());
    const target = 's3.1.1'; // first question of Step 3
    const after = scheduleFor(withAnchor(defaultSettings(), target, '2027-01-15'));
    const idx = TASKS_BY_TRACK.dsa.findIndex((t) => t.id === target);
    TASKS_BY_TRACK.dsa.slice(0, idx).forEach((t) => expect(after.tasks.get(t.id)).toEqual(before.tasks.get(t.id)));
    expect(after.tasks.get(target)!.start).toBe('2027-01-15');
    // Python and System Design are unchanged everywhere inside the plan range.
    for (const t of [...TASKS_BY_TRACK.python, ...TASKS_BY_TRACK.sd]) {
      const b = before.tasks.get(t.id)!;
      if (b.date <= '2027-03-02') expect(after.tasks.get(t.id)).toEqual(b);
    }
  });

  it('removing a custom date restores the automatic schedule', () => {
    const anchored = withAnchor(defaultSettings(), 's3.1.1', '2027-01-15');
    expect(scheduleFor(withAnchor(anchored, 's3.1.1', null))).toEqual(scheduleFor(defaultSettings()));
  });

  it('a plan-wide change keeps completed work and reschedules overdue work from today', () => {
    const settings = defaultSettings();
    const current = scheduleFor(settings);
    const first = TASKS_BY_TRACK.dsa[0].id; // done on its day
    const second = TASKS_BY_TRACK.dsa[1].id; // overdue
    const c: ChangeContext = { today: '2026-12-10', completedAt: new Map([[first, '2026-12-02']]), current };
    const next = withCatchUp(settings, c);
    const after = scheduleFor(next);
    expect(after.tasks.get(first)!.sessions).toEqual(current.tasks.get(first)!.sessions);
    expect(after.tasks.get(second)!.start).toBe('2026-12-10');
    expect(next.resumeFrom).toEqual({ dsa: '2026-12-10', python: '2026-12-10', sd: '2026-12-10' });
  });

  it('tasks completed ahead of schedule stop reserving future time', () => {
    const settings = defaultSettings();
    const late = TASKS_BY_TRACK.dsa[200].id;
    const next = withCoreChange(settings, settings, ctx('2026-12-03', [[late, '2026-12-03']], settings));
    expect(next.frozen[late]).toEqual([{ date: '2026-12-03', minutes: TASKS_BY_TRACK.dsa[200].minutes }]);
  });

  it('moving the start date later shifts every track to the new start', () => {
    const settings = defaultSettings();
    const next = withCoreChange(settings, { ...settings, startDate: '2026-12-15' }, ctx('2026-12-02'));
    const r = scheduleFor(next);
    for (const t of [TASKS_BY_TRACK.dsa[0], TASKS_BY_TRACK.python[0], TASKS_BY_TRACK.sd[0]]) {
      expect(r.tasks.get(t.id)!.start).toBe('2026-12-15');
    }
  });

  it('reset restores default dates and clears custom dates', () => {
    const custom = withAnchor({ ...defaultSettings(), endDate: '2027-06-30' }, 's3.1.1', '2027-01-15');
    const next = withReset(custom, ctx('2026-12-02'));
    expect(next.startDate).toBe('2026-12-02');
    expect(next.endDate).toBe('2027-03-02');
    expect(next.anchors).toEqual({});
  });
});
