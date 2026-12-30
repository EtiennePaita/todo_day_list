import { describe, expect, it } from 'vitest';
import type { AppData, Task } from '../../lib/storage';
import { makeTask } from '../../test/makeTask';
import { buildLists } from './taskRules';
import { tasksReducer, type TaskChanges, type TasksAction } from './tasksReducer';

const today = '2026-12-30';
const now = '2026-12-30T14:00:00.000Z';
const state = (...tasks: Task[]): AppData => ({ tasks, categories: [] });
const add = (id: string, title: string, date: string | null = null): TasksAction => ({
  type: 'added',
  id,
  title,
  date,
  categoryId: null,
  today,
  now,
});

describe('tasksReducer', () => {
  it('adds a trimmed task at the top of the undated list', () => {
    const next = [add('a', '  Un  '), add('b', 'Deux')].reduce(tasksReducer, state());
    expect(buildLists(next.tasks).undated.active.map((task) => task.title)).toEqual(['Deux', 'Un']);
  });

  it('refuses an empty title or a past day', () => {
    const before = state();
    expect(tasksReducer(before, add('a', '   '))).toBe(before);
    expect(tasksReducer(before, add('a', 'Un', '2026-12-29'))).toBe(before);
  });

  it('moves a task between lists when its date is set, then removed', () => {
    const before = state(makeTask({ id: 'a', position: 5 }), makeTask({ id: 'b', position: 1 }));
    const dated = tasksReducer(before, {
      type: 'updated',
      id: 'a',
      changes: { title: 'a', date: '2027-01-04' },
      today,
    });
    expect(buildLists(dated.tasks).dated.groups[0]?.day).toBe('2027-01-04');
    expect(dated.tasks[0]?.originalDate).toBe('2027-01-04');

    const undated = tasksReducer(dated, {
      type: 'updated',
      id: 'a',
      changes: { title: 'a', date: null },
      today,
    });
    expect(buildLists(undated.tasks).undated.active.map((task) => task.id)).toEqual(['a', 'b']);
    expect(undated.tasks[0]?.originalDate).toBeNull();
  });

  it('keeps the original date when only the title changes', () => {
    const before = state(makeTask({ id: 'a', date: today, originalDate: '2026-12-28' }));
    const next = tasksReducer(before, {
      type: 'updated',
      id: 'a',
      changes: { title: 'Neuf', date: today },
      today,
    });
    expect(next.tasks[0]).toMatchObject({ title: 'Neuf', originalDate: '2026-12-28' });
  });

  it('refuses to move a task to a past day', () => {
    const before = state(makeTask({ id: 'a' }));
    const next = tasksReducer(before, {
      type: 'updated',
      id: 'a',
      changes: { title: 'a', date: '2026-12-01' },
      today,
    });
    expect(next.tasks[0]?.date).toBeNull();
  });

  it('rolls a task over to today when it is reopened from a past day', () => {
    const before = state(makeTask({ id: 'a', date: '2026-12-10', completedAt: now }));
    const next = tasksReducer(before, { type: 'toggled', id: 'a', today, now });
    expect(next.tasks[0]).toMatchObject({
      completedAt: null,
      date: today,
      originalDate: '2026-12-10',
    });
  });

  it('restores a deleted task where it was', () => {
    const task = makeTask({ id: 'a', position: 1 });
    const before = state(task, makeTask({ id: 'b', position: 2 }));
    const deleted = tasksReducer(before, { type: 'deleted', id: 'a' });
    expect(deleted.tasks).toHaveLength(1);
    const restored = tasksReducer(deleted, { type: 'restored', tasks: [task], today });
    expect(buildLists(restored.tasks).undated.active.map(({ id }) => id)).toEqual(['a', 'b']);
  });

  it('sets the priority and category of a task', () => {
    const next = tasksReducer(state(makeTask({ id: 'a' })), {
      type: 'updated',
      id: 'a',
      changes: { priority: 'high', categoryId: 'c' },
      today,
    });
    expect(next.tasks[0]).toMatchObject({ priority: 'high', categoryId: 'c' });
  });

  it.each([
    ['down', 'a', 'c', ['b', 'c', 'a']],
    ['up', 'c', 'a', ['c', 'a', 'b']],
  ])('moves an undated task %s', (_, id, overId, expected) => {
    const before = state(
      makeTask({ id: 'a', position: -4 }),
      makeTask({ id: 'b', position: 0 }),
      makeTask({ id: 'c', position: 7 }),
    );
    const next = tasksReducer(before, { type: 'reordered', id, overId });
    expect(buildLists(next.tasks).undated.active.map((task) => task.id)).toEqual(expected);
  });

  it('adds a new task on top after reordering', () => {
    const before = state(makeTask({ id: 'a', position: 0 }), makeTask({ id: 'b', position: 1 }));
    const moved = tasksReducer(before, { type: 'reordered', id: 'b', overId: 'a' });
    const next = tasksReducer(moved, add('c', 'c'));
    expect(buildLists(next.tasks).undated.active.map((task) => task.id)).toEqual(['c', 'b', 'a']);
  });
});

describe('categories', () => {
  const create = (id: string, name: string): TasksAction => ({ type: 'categoryAdded', id, name });

  it('gives each new category a different colour', () => {
    const next = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
      .map((id) => create(id, id))
      .reduce(tasksReducer, state());
    expect(new Set(next.categories.map((category) => category.color)).size).toBe(8);
  });

  it('refuses an empty or already used name, whatever its case', () => {
    const before = tasksReducer(state(), create('a', 'Maison'));
    expect(tasksReducer(before, create('b', '  '))).toBe(before);
    expect(tasksReducer(before, create('b', ' MAISON '))).toBe(before);
  });

  it('renames and recolours a category', () => {
    const before = tasksReducer(state(), create('a', 'Maison'));
    const next = tasksReducer(before, {
      type: 'categoryEdited',
      id: 'a',
      name: 'maison',
      color: 'rose',
    });
    expect(next.categories).toEqual([{ id: 'a', name: 'maison', color: 'rose' }]);
  });

  it('keeps the tasks of a deleted category, even those restored later', () => {
    const task = makeTask({ id: 'a', categoryId: 'c' });
    const before = tasksReducer(state(task), create('c', 'Maison'));
    const next = tasksReducer(before, { type: 'categoryDeleted', id: 'c' });
    expect(next.categories).toEqual([]);
    expect(next.tasks[0]?.categoryId).toBeNull();
    const restored = tasksReducer(state(), { type: 'restored', tasks: [task], today });
    expect(restored.tasks[0]?.categoryId).toBeNull();
  });
});

describe('merged', () => {
  it('adds only the missing tasks and reuses categories with the same name', () => {
    const before: AppData = {
      tasks: [makeTask({ id: 'a', title: 'Version actuelle' })],
      categories: [{ id: 'c1', name: 'Maison', color: 'sage' }],
    };
    const data: AppData = {
      tasks: [
        makeTask({ id: 'a', title: 'Ancienne version' }),
        makeTask({ id: 'b', categoryId: 'x1', date: '2026-12-20' }),
        makeTask({ id: 'c', categoryId: 'x2' }),
        makeTask({ id: 'd', categoryId: 'inconnue' }),
      ],
      categories: [
        { id: 'x1', name: 'maison', color: 'rose' },
        { id: 'x2', name: 'Travail', color: 'sky' },
      ],
    };
    const next = tasksReducer(before, { type: 'merged', data, today });
    expect(next.categories.map((category) => category.name)).toEqual(['Maison', 'Travail']);
    expect(next.tasks).toMatchObject([
      { id: 'a', title: 'Version actuelle' },
      { id: 'b', categoryId: 'c1', date: today, originalDate: '2026-12-20' },
      { id: 'c', categoryId: 'x2' },
      { id: 'd', categoryId: null },
    ]);
  });
});

describe('updated', () => {
  const update = (task: Task, changes: TaskChanges) =>
    tasksReducer(state(task), { type: 'updated', id: task.id, changes, today }).tasks[0];

  it('changes only what it is given', () => {
    const task = makeTask({ id: 'a', note: 'Note', priority: 'high', date: today });
    expect(update(task, { note: 'Autre' })).toEqual({ ...task, note: 'Autre' });
  });

  it('keeps the title when the new one is empty', () => {
    expect(update(makeTask({ id: 'a' }), { title: '  ' })?.title).toBe('a');
  });

  it('can empty the note', () => {
    expect(update(makeTask({ id: 'a', note: 'Note' }), { note: '' })?.note).toBe('');
  });
});

describe('subtasks', () => {
  const subtask = (id: string, done = false) => ({ id, title: id, done });
  const before = state(
    makeTask({ id: 'a', subtasks: [subtask('x'), subtask('y'), subtask('z')] }),
    makeTask({ id: 'b' }),
  );
  const run = (action: TasksAction) => tasksReducer(before, action).tasks[0]?.subtasks;

  it('adds one at the end and refuses an empty title', () => {
    expect(run({ type: 'subtaskAdded', taskId: 'a', id: 'n', title: ' Neuf ' })?.at(-1)).toEqual({
      id: 'n',
      title: 'Neuf',
      done: false,
    });
    expect(run({ type: 'subtaskAdded', taskId: 'a', id: 'n', title: ' ' })).toHaveLength(3);
  });

  it('checks, renames and deletes one, leaving the task open', () => {
    const next = tasksReducer(before, {
      type: 'subtaskUpdated',
      taskId: 'a',
      id: 'y',
      changes: { done: true },
    });
    expect(next.tasks[0]).toMatchObject({
      completedAt: null,
      subtasks: [subtask('x'), subtask('y', true), subtask('z')],
    });
    expect(
      run({ type: 'subtaskUpdated', taskId: 'a', id: 'x', changes: { title: 'Un' } })?.[0],
    ).toEqual({ id: 'x', title: 'Un', done: false });
    expect(
      run({ type: 'subtaskUpdated', taskId: 'a', id: 'x', changes: { title: ' ' } })?.[0],
    ).toEqual(subtask('x'));
    expect(run({ type: 'subtaskDeleted', taskId: 'a', id: 'y' })).toEqual([
      subtask('x'),
      subtask('z'),
    ]);
  });

  it('moves one', () => {
    const moved = run({ type: 'subtaskMoved', taskId: 'a', id: 'z', overId: 'x' });
    expect(moved?.map(({ id }) => id)).toEqual(['z', 'x', 'y']);
  });
});
