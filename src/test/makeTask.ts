import type { Task } from '../lib/storage';

export function makeTask(overrides: Partial<Task> & { id: string }): Task {
  return {
    title: overrides.id,
    date: null,
    originalDate: overrides.date ?? null,
    priority: 'normal',
    categoryId: null,
    position: 0,
    completedAt: null,
    note: '',
    subtasks: [],
    createdAt: '2026-12-01T10:00:00.000Z',
    ...overrides,
  };
}
