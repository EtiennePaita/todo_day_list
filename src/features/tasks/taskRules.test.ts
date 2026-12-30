import { describe, expect, it } from 'vitest';
import { makeTask } from '../../test/makeTask';
import { buildLists, isRolledOver, rollOver } from './taskRules';

const ids = (tasks: { id: string }[]) => tasks.map((task) => task.id);

describe('rollOver', () => {
  it.each([
    ['yesterday', '2026-12-29', '2026-12-30'],
    ['several days ago', '2026-12-20', '2026-12-30'],
    ['the previous month', '2026-11-30', '2026-12-01'],
    ['the previous year', '2026-12-31', '2027-01-01'],
  ])('moves an open task from %s to today and keeps its original date', (_, date, today) => {
    const [task] = rollOver([makeTask({ id: 'a', date })], today);
    expect(task).toMatchObject({ date: today, originalDate: date });
    expect(task && isRolledOver(task)).toBe(true);
  });

  it('gives the same result when run twice', () => {
    const once = rollOver([makeTask({ id: 'a', date: '2026-12-20' })], '2026-12-30');
    expect(rollOver(once, '2026-12-30')).toBe(once);
  });

  it('leaves done, undated, current and future tasks alone', () => {
    const tasks = [
      makeTask({ id: 'done', date: '2026-12-20', completedAt: '2026-12-20T10:00:00.000Z' }),
      makeTask({ id: 'undated' }),
      makeTask({ id: 'today', date: '2026-12-30' }),
      makeTask({ id: 'later', date: '2027-03-30' }),
    ];
    expect(rollOver(tasks, '2026-12-30')).toBe(tasks);
  });
});

describe('buildLists', () => {
  it('sorts dated tasks from the nearest to the furthest', () => {
    const { dated } = buildLists([
      makeTask({ id: 'in-3-months', date: '2027-03-30' }),
      makeTask({ id: 'tomorrow', date: '2026-12-31' }),
      makeTask({ id: 'today-late', date: '2026-12-30', createdAt: '2026-12-02T10:00:00.000Z' }),
      makeTask({ id: 'today-rolled', date: '2026-12-30', originalDate: '2026-12-01' }),
    ]);
    expect(dated.groups.map((group) => [group.day, ids(group.tasks)])).toEqual([
      ['2026-12-30', ['today-rolled', 'today-late']],
      ['2026-12-31', ['tomorrow']],
      ['2027-03-30', ['in-3-months']],
    ]);
  });

  it('keeps undated tasks apart, in manual order', () => {
    const { undated, dated } = buildLists([
      makeTask({ id: 'second', position: 2 }),
      makeTask({ id: 'first', position: 1 }),
      makeTask({ id: 'dated', date: '2026-12-30' }),
    ]);
    expect(ids(undated.active)).toEqual(['first', 'second']);
    expect(dated.groups).toHaveLength(1);
  });

  it('puts done tasks apart, latest completion first', () => {
    const { undated, dated } = buildLists([
      makeTask({ id: 'old', completedAt: '2026-12-01T10:00:00.000Z' }),
      makeTask({ id: 'recent', completedAt: '2026-12-05T10:00:00.000Z' }),
      makeTask({ id: 'dated', date: '2026-12-02', completedAt: '2026-12-02T10:00:00.000Z' }),
    ]);
    expect(undated.active).toEqual([]);
    expect(ids(undated.done)).toEqual(['recent', 'old']);
    expect(ids(dated.done)).toEqual(['dated']);
  });
});
