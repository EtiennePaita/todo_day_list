import type { Day } from '../../lib/dates';
import { pickColor, type CategoryColor } from '../../lib/categoryColors';
import {
  NOTE_MAX_LENGTH,
  TITLE_MAX_LENGTH,
  type AppData,
  type Subtask,
  type Task,
} from '../../lib/storage';
import { findCategoryByName, normalizeCategoryName } from '../categories/categoryRules';
import { buildLists, rollOver, rollOverTask, topPosition } from './taskRules';

export type TaskChanges = Partial<
  Pick<Task, 'title' | 'date' | 'priority' | 'categoryId' | 'note'>
>;
export type SubtaskChanges = Partial<Pick<Subtask, 'title' | 'done'>>;

export type TasksAction =
  | {
      type: 'added';
      id: string;
      title: string;
      date: Day | null;
      categoryId: string | null;
      today: Day;
      now: string;
    }
  | { type: 'toggled'; id: string; today: Day; now: string }
  | { type: 'updated'; id: string; changes: TaskChanges; today: Day }
  | { type: 'subtaskAdded'; taskId: string; id: string; title: string }
  | { type: 'subtaskUpdated'; taskId: string; id: string; changes: SubtaskChanges }
  | { type: 'subtaskDeleted'; taskId: string; id: string }
  | { type: 'subtaskMoved'; taskId: string; id: string; overId: string }
  | { type: 'reordered'; id: string; overId: string }
  | { type: 'deleted'; id: string }
  | { type: 'restored'; tasks: Task[]; today: Day }
  | { type: 'rolledOver'; today: Day }
  | { type: 'replaced'; data: AppData; today: Day }
  | { type: 'merged'; data: AppData; today: Day }
  | { type: 'categoryAdded'; id: string; name: string }
  | { type: 'categoryEdited'; id: string; name: string; color: CategoryColor }
  | { type: 'categoryDeleted'; id: string };

export function normalizeTitle(title: string): string {
  return title.trim().slice(0, TITLE_MAX_LENGTH).trim();
}

/** Un jour passé n'est accepté que si la tâche l'avait déjà (tâche terminée). */
export function isDateAllowed(date: Day | null, today: Day, current: Day | null = null): boolean {
  return date === null || date === current || date >= today;
}

export function tasksReducer(state: AppData, action: TasksAction): AppData {
  switch (action.type) {
    case 'added': {
      const title = normalizeTitle(action.title);
      if (!title || !isDateAllowed(action.date, action.today)) return state;
      const task: Task = {
        id: action.id,
        title,
        date: action.date,
        originalDate: action.date,
        priority: 'normal',
        categoryId: state.categories.some(({ id }) => id === action.categoryId)
          ? action.categoryId
          : null,
        position: topPosition(state.tasks),
        completedAt: null,
        createdAt: action.now,
        note: '',
        subtasks: [],
      };
      return { ...state, tasks: [...state.tasks, task] };
    }
    case 'toggled':
      return updateTask(state, action.id, (task) =>
        rollOverTask(
          { ...task, completedAt: task.completedAt === null ? action.now : null },
          action.today,
        ),
      );
    case 'updated':
      return updateTask(state, action.id, (task) =>
        applyChanges(task, action.changes, action.today, topPosition(state.tasks)),
      );
    case 'subtaskAdded': {
      const title = normalizeTitle(action.title);
      if (!title) return state;
      return updateSubtasks(state, action.taskId, (subtasks) => [
        ...subtasks,
        { id: action.id, title, done: false },
      ]);
    }
    case 'subtaskUpdated':
      return updateSubtasks(state, action.taskId, (subtasks) =>
        subtasks.map((subtask) => {
          if (subtask.id !== action.id) return subtask;
          const { title = subtask.title, done = subtask.done } = action.changes;
          return { ...subtask, title: normalizeTitle(title) || subtask.title, done };
        }),
      );
    case 'subtaskDeleted':
      return updateSubtasks(state, action.taskId, (subtasks) =>
        subtasks.filter((subtask) => subtask.id !== action.id),
      );
    case 'subtaskMoved':
      return updateSubtasks(state, action.taskId, (subtasks) =>
        moveItem(subtasks, action.id, action.overId),
      );
    case 'reordered': {
      const { active } = buildLists(state.tasks).undated;
      const order = moveItem(active, action.id, action.overId);
      if (order === active) return state;
      const positions = new Map(order.map((task, index) => [task.id, index]));
      return {
        ...state,
        tasks: state.tasks.map((task) => ({
          ...task,
          position: positions.get(task.id) ?? task.position,
        })),
      };
    }
    case 'deleted':
      return { ...state, tasks: state.tasks.filter((task) => task.id !== action.id) };
    case 'restored': {
      const known = new Set(state.tasks.map((task) => task.id));
      const missing = action.tasks
        .filter((task) => !known.has(task.id))
        .map((task) =>
          // La catégorie a pu être supprimée entre-temps.
          state.categories.some((category) => category.id === task.categoryId)
            ? task
            : { ...task, categoryId: null },
        );
      return { ...state, tasks: rollOver([...state.tasks, ...missing], action.today) };
    }
    case 'rolledOver': {
      const tasks = rollOver(state.tasks, action.today);
      return tasks === state.tasks ? state : { ...state, tasks };
    }
    case 'replaced':
      return { ...action.data, tasks: rollOver(action.data.tasks, action.today) };
    case 'merged':
      return mergeData(state, action.data, action.today);
    case 'categoryAdded': {
      const name = normalizeCategoryName(action.name);
      if (!name || findCategoryByName(state.categories, name)) return state;
      const category = { id: action.id, name, color: pickColor(state.categories) };
      return { ...state, categories: [...state.categories, category] };
    }
    case 'categoryEdited': {
      const name = normalizeCategoryName(action.name);
      const homonym = findCategoryByName(state.categories, name);
      if (!name || (homonym && homonym.id !== action.id)) return state;
      return {
        ...state,
        categories: state.categories.map((category) =>
          category.id === action.id ? { ...category, name, color: action.color } : category,
        ),
      };
    }
    case 'categoryDeleted':
      return {
        categories: state.categories.filter((category) => category.id !== action.id),
        tasks: state.tasks.map((task) =>
          task.categoryId === action.id ? { ...task, categoryId: null } : task,
        ),
      };
  }
}

function updateTask(state: AppData, id: string, update: (task: Task) => Task): AppData {
  return { ...state, tasks: state.tasks.map((task) => (task.id === id ? update(task) : task)) };
}

function updateSubtasks(
  state: AppData,
  taskId: string,
  update: (subtasks: Subtask[]) => Subtask[],
): AppData {
  return updateTask(state, taskId, (task) => ({ ...task, subtasks: update(task.subtasks) }));
}

/** Ignore un titre vide ou un jour passé, sans refuser les autres changements. */
function applyChanges(task: Task, changes: TaskChanges, today: Day, top: number): Task {
  const { priority, categoryId, note, date } = { ...task, ...changes };
  const updated: Task = {
    ...task,
    title: normalizeTitle(changes.title ?? '') || task.title,
    priority,
    categoryId,
    note: note.slice(0, NOTE_MAX_LENGTH),
  };
  if (date === task.date || !isDateAllowed(date, today)) return updated;
  return {
    ...updated,
    date,
    originalDate: date,
    position: date === null ? top : task.position,
  };
}

/** Met un élément à la place d'un autre. Renvoie le même tableau si rien ne bouge. */
function moveItem<T extends { id: string }>(items: T[], id: string, overId: string): T[] {
  const from = items.findIndex((item) => item.id === id);
  const to = items.findIndex((item) => item.id === overId);
  const moved = items[from];
  if (!moved || to === -1 || from === to) return items;
  const order = items.filter((item) => item !== moved);
  order.splice(to, 0, moved);
  return order;
}

/** Ajoute les tâches absentes, sans toucher aux tâches et catégories déjà présentes. */
function mergeData(state: AppData, incoming: AppData, today: Day): AppData {
  const categories = [...state.categories];
  const categoryIds = new Map<string, string>();
  for (const category of incoming.categories) {
    const existing =
      categories.find(({ id }) => id === category.id) ??
      findCategoryByName(categories, category.name);
    if (!existing) categories.push(category);
    categoryIds.set(category.id, existing?.id ?? category.id);
  }
  const known = new Set(state.tasks.map((task) => task.id));
  const missing = incoming.tasks
    .filter((task) => !known.has(task.id))
    .map((task) => ({
      ...task,
      categoryId: task.categoryId === null ? null : (categoryIds.get(task.categoryId) ?? null),
    }));
  return { categories, tasks: rollOver([...state.tasks, ...missing], today) };
}
