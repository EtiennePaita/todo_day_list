import { describe, expect, it, vi } from 'vitest';
import { makeTask } from '../test/makeTask';
import { loadData, saveSerialized, serializeData, STORAGE_KEY, type Task } from './storage';

const backups = () => Object.keys(localStorage).filter((key) => key.includes(':backup:'));

/** Une tâche telle qu'elle était enregistrée avant la version 3. */
function withoutV3Fields(task: Task) {
  return Object.fromEntries(
    Object.entries(task).filter(([field]) => field !== 'note' && field !== 'subtasks'),
  );
}

describe('storage', () => {
  it('starts empty when nothing is stored', () => {
    expect(loadData()).toEqual({ data: { tasks: [], categories: [] }, status: 'ok' });
  });

  it('reads back what it wrote', () => {
    const data = { tasks: [makeTask({ id: 'a', date: '2026-12-30' })], categories: [] };
    expect(saveSerialized(serializeData(data))).toBe(true);
    expect(loadData()).toEqual({ data, status: 'ok' });
  });

  it('upgrades version 1 data, giving a colour to each category', () => {
    const tasks = [makeTask({ id: 'a', categoryId: 'c1' })];
    const categories = [
      { id: 'c1', name: 'Maison' },
      { id: 'c2', name: 'Travail' },
    ];
    const file = { version: 1, tasks: tasks.map(withoutV3Fields), categories };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(file));
    expect(loadData()).toEqual({
      status: 'ok',
      data: {
        tasks,
        categories: [
          { id: 'c1', name: 'Maison', color: 'sage' },
          { id: 'c2', name: 'Travail', color: 'lavender' },
        ],
      },
    });
    expect(backups()).toEqual([]);
  });

  it('upgrades version 2 data, adding an empty note and no subtasks', () => {
    const task = makeTask({ id: 'a', date: '2026-12-30', priority: 'high', categoryId: 'c1' });
    const categories = [{ id: 'c1', name: 'Maison', color: 'rose' }];
    const file = { version: 2, tasks: [withoutV3Fields(task)], categories };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(file));
    expect(loadData()).toEqual({ status: 'ok', data: { tasks: [task], categories } });
    expect(backups()).toEqual([]);
  });

  it.each([
    ['invalid JSON', '{oops'],
    ['an invalid task', JSON.stringify({ version: 1, tasks: [{ id: 'a' }], categories: [] })],
    ['an unknown version', JSON.stringify({ version: 0, tasks: [], categories: [] })],
  ])('keeps a copy of %s before starting over', (_, raw) => {
    localStorage.setItem(STORAGE_KEY, raw);
    expect(loadData().status).toBe('reset');
    expect(backups().map((key) => localStorage.getItem(key))).toEqual([raw]);
  });

  it('forbids writing when the unreadable data could not be copied', () => {
    localStorage.setItem(STORAGE_KEY, '{oops');
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    expect(loadData().status).toBe('blocked');
    expect(localStorage.getItem(STORAGE_KEY)).toBe('{oops');
  });

  it('reports a failed write', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
    expect(saveSerialized('{}')).toBe(false);
  });
});
