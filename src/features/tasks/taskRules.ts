import type { Day } from '../../lib/dates';
import type { Task } from '../../lib/storage';

export interface DayGroup {
  day: Day;
  tasks: Task[];
}

export interface TaskLists {
  undated: { active: Task[]; done: Task[] };
  dated: { groups: DayGroup[]; done: Task[] };
}

const compare = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);

export function rollOverTask(task: Task, today: Day): Task {
  if (task.date === null || task.completedAt !== null || task.date >= today) return task;
  return { ...task, date: today };
}

/** Renvoie le même tableau si rien ne change, pour éviter un rendu et une écriture inutiles. */
export function rollOver(tasks: Task[], today: Day): Task[] {
  const next = tasks.map((task) => rollOverTask(task, today));
  return next.some((task, index) => task !== tasks[index]) ? next : tasks;
}

export function isRolledOver(task: Task): boolean {
  return task.originalDate !== null && task.date !== task.originalDate;
}

export function topPosition(tasks: Task[]): number {
  return tasks.reduce((lowest, task) => Math.min(lowest, task.position), 1) - 1;
}

function byLatestCompletion(a: Task, b: Task) {
  return compare(b.completedAt ?? '', a.completedAt ?? '');
}

export function buildLists(tasks: Task[]): TaskLists {
  const undated = tasks.filter((task) => task.date === null);
  const dated = tasks.filter((task) => task.date !== null);
  return {
    undated: {
      active: undated
        .filter((task) => task.completedAt === null)
        .sort((a, b) => a.position - b.position),
      done: undated.filter((task) => task.completedAt !== null).sort(byLatestCompletion),
    },
    dated: {
      groups: groupByDay(dated.filter((task) => task.completedAt === null)),
      done: dated.filter((task) => task.completedAt !== null).sort(byLatestCompletion),
    },
  };
}

function groupByDay(tasks: Task[]): DayGroup[] {
  const groups = new Map<Day, Task[]>();
  for (const task of tasks) {
    if (task.date === null) continue;
    const group = groups.get(task.date);
    if (group) group.push(task);
    else groups.set(task.date, [task]);
  }
  return Array.from(groups, ([day, group]) => ({
    day,
    tasks: group.sort((a, b) => compare(a.createdAt, b.createdAt)),
  })).sort((a, b) => compare(a.day, b.day));
}
