import { z } from 'zod';
import { CATEGORY_COLORS, pickColor } from './categoryColors';
import { isDay } from './dates';

export const STORAGE_KEY = 'todo_day_list';
export const STORAGE_VERSION = 3;
export const TITLE_MAX_LENGTH = 200;
export const NOTE_MAX_LENGTH = 5000;
export const CATEGORY_NAME_MAX_LENGTH = 40;

const day = z.string().refine(isDay);

const taskV2Schema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(TITLE_MAX_LENGTH),
  date: day.nullable(),
  originalDate: day.nullable(),
  priority: z.enum(['high', 'normal', 'low']),
  categoryId: z.string().nullable(),
  position: z.number(),
  completedAt: z.iso.datetime().nullable(),
  createdAt: z.iso.datetime(),
});

const subtaskSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(TITLE_MAX_LENGTH),
  done: z.boolean(),
});

const taskSchema = taskV2Schema.extend({
  note: z.string().max(NOTE_MAX_LENGTH),
  /** Dans l'ordre affiché. */
  subtasks: z.array(subtaskSchema),
});

const categoryV1Schema = z.object({ id: z.string().min(1), name: z.string().min(1) });
const categorySchema = categoryV1Schema.extend({ color: z.enum(CATEGORY_COLORS) });

const fileV1Schema = z.object({
  version: z.literal(1),
  tasks: z.array(taskV2Schema),
  categories: z.array(categoryV1Schema),
});

const fileV2Schema = z.object({
  version: z.literal(2),
  tasks: z.array(taskV2Schema),
  categories: z.array(categorySchema),
});

const fileSchema = z.object({
  version: z.literal(STORAGE_VERSION),
  tasks: z.array(taskSchema),
  categories: z.array(categorySchema),
});

export type Subtask = z.infer<typeof subtaskSchema>;
export type Task = z.infer<typeof taskSchema>;
export type Priority = Task['priority'];
export type Category = z.infer<typeof categorySchema>;
export interface AppData {
  tasks: Task[];
  categories: Category[];
}

export interface LoadResult {
  data: AppData;
  /**
   * `reset` : données illisibles, copiées à part.
   * `blocked` : stockage inaccessible ou copie impossible, donc rien ne doit être écrit.
   */
  status: 'ok' | 'reset' | 'blocked';
}

const emptyData = (): AppData => ({ tasks: [], categories: [] });

export function parseData(raw: string): AppData | null {
  try {
    const json: unknown = JSON.parse(raw);
    const v1 = fileV1Schema.safeParse(json);
    if (v1.success) return migrateFromV1(v1.data);
    const v2 = fileV2Schema.safeParse(json);
    if (v2.success) return migrateFromV2(v2.data);
    const result = fileSchema.safeParse(json);
    if (!result.success) return null;
    return { tasks: result.data.tasks, categories: result.data.categories };
  } catch {
    return null;
  }
}

/** La version 2 ajoute une couleur à chaque catégorie. */
function migrateFromV1({ tasks, categories }: z.infer<typeof fileV1Schema>): AppData {
  return migrateFromV2({
    tasks,
    categories: categories.reduce<Category[]>(
      (done, category) => [...done, { ...category, color: pickColor(done) }],
      [],
    ),
  });
}

/** La version 3 ajoute une note et des sous-tâches à chaque tâche. */
function migrateFromV2({
  tasks,
  categories,
}: Pick<z.infer<typeof fileV2Schema>, 'tasks' | 'categories'>): AppData {
  return { tasks: tasks.map((task) => ({ ...task, note: '', subtasks: [] })), categories };
}

export function serializeData({ tasks, categories }: AppData): string {
  return JSON.stringify({ version: STORAGE_VERSION, tasks, categories });
}

export function loadData(): LoadResult {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) return { data: emptyData(), status: 'ok' };
    const data = parseData(raw);
    if (data) return { data, status: 'ok' };
    localStorage.setItem(`${STORAGE_KEY}:backup:${Date.now()}`, raw);
    return { data: emptyData(), status: 'reset' };
  } catch {
    return { data: emptyData(), status: 'blocked' };
  }
}

export function saveSerialized(serialized: string): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, serialized);
    return true;
  } catch {
    return false;
  }
}

/** Prévient quand un autre onglet a enregistré des données valides. */
export function subscribeToOtherTabs(onChange: (data: AppData, raw: string) => void) {
  const listener = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY || event.newValue === null) return;
    const data = parseData(event.newValue);
    if (data) onChange(data, event.newValue);
  };
  window.addEventListener('storage', listener);
  return () => window.removeEventListener('storage', listener);
}
