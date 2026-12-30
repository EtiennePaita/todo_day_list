import { createContext, useContext } from 'react';
import type { Day } from '../../lib/dates';
import type { CategoryColor } from '../../lib/categoryColors';
import type { AppData, Category, LoadResult, Subtask, Task } from '../../lib/storage';
import type { SubtaskChanges, TaskChanges } from './tasksReducer';

export interface TasksContextValue {
  tasks: Task[];
  categories: Category[];
  today: Day;
  loadStatus: LoadResult['status'];
  saveFailed: boolean;
  /** Tâches supprimées que l'on peut encore rétablir. */
  removed: Task[];
  /** Dernier message destiné aux lecteurs d'écran. */
  announcement: string;
  addTask: (title: string, date: Day | null, categoryId: string | null) => void;
  toggleTask: (task: Task) => void;
  updateTask: (id: string, changes: TaskChanges) => void;
  /** Crée la catégorie, ou réutilise celle qui porte déjà ce nom. */
  assignNewCategory: (taskId: string, name: string) => void;
  addSubtask: (taskId: string, title: string) => void;
  updateSubtask: (taskId: string, id: string, changes: SubtaskChanges) => void;
  deleteSubtask: (taskId: string, subtask: Subtask) => void;
  moveSubtask: (taskId: string, id: string, overId: string) => void;
  moveTask: (id: string, overId: string) => void;
  deleteTask: (task: Task) => void;
  undoDelete: () => void;
  forgetRemoved: () => void;
  addCategory: (name: string) => void;
  editCategory: (id: string, name: string, color: CategoryColor) => void;
  deleteCategory: (category: Category) => void;
  /** Ajoute les tâches absentes de la liste. */
  mergeData: (data: AppData) => void;
  replaceData: (data: AppData) => void;
}

export const TasksContext = createContext<TasksContextValue | null>(null);

export function useTasks(): TasksContextValue {
  const value = useContext(TasksContext);
  if (!value) throw new Error('useTasks must be used inside TasksProvider');
  return value;
}
