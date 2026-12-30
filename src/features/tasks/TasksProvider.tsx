import {
  useEffect,
  useEffectEvent,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createId } from '../../lib/createId';
import { animateRows, captureRows, type RowPositions } from '../../lib/listMotion';
import {
  saveSerialized,
  serializeData,
  subscribeToOtherTabs,
  type LoadResult,
  type Task,
} from '../../lib/storage';
import { findCategoryByName } from '../categories/categoryRules';
import { TasksContext, type TasksContextValue } from './tasksContext';
import { tasksReducer, type TasksAction } from './tasksReducer';
import { useToday } from './useToday';

interface Props {
  loaded: LoadResult;
  children: ReactNode;
}

export function TasksProvider({ loaded, children }: Props) {
  const today = useToday();
  const [state, dispatch] = useReducer(tasksReducer, loaded.data, (data) =>
    tasksReducer(data, { type: 'rolledOver', today }),
  );
  const [saveFailed, setSaveFailed] = useState(false);
  const [removed, setRemoved] = useState<Task[]>([]);
  const [announcement, setAnnouncement] = useState('');
  const rowsBefore = useRef<RowPositions | null>(null);
  const lastSaved = useRef<string | null>(null);

  /** Pour les changements demandés par l'utilisateur, que l'animation aide à suivre. */
  const dispatchWithMotion = (action: TasksAction) => {
    rowsBefore.current = captureRows();
    dispatch(action);
  };

  useLayoutEffect(() => {
    if (!rowsBefore.current) return;
    animateRows(rowsBefore.current);
    rowsBefore.current = null;
  }, [state.tasks]);

  useEffect(() => {
    dispatch({ type: 'rolledOver', today });
  }, [today]);

  useEffect(() => {
    if (loaded.status === 'blocked') return;
    const serialized = serializeData(state);
    if (serialized === lastSaved.current) return;
    const saved = saveSerialized(serialized);
    if (saved) lastSaved.current = serialized;
    setSaveFailed(!saved);
  }, [state, loaded.status]);

  const replaceFromOtherTab = useEffectEvent((data: LoadResult['data'], raw: string) => {
    lastSaved.current = raw;
    dispatch({ type: 'replaced', data, today });
  });

  useEffect(() => subscribeToOtherTabs((data, raw) => replaceFromOtherTab(data, raw)), []);

  const addCategory = (name: string): string => {
    const id = createId();
    dispatch({ type: 'categoryAdded', id, name });
    return id;
  };

  const value: TasksContextValue = {
    tasks: state.tasks,
    categories: state.categories,
    today,
    loadStatus: loaded.status,
    saveFailed,
    removed,
    announcement,
    addTask: (title, date, categoryId) => {
      const now = new Date().toISOString();
      dispatchWithMotion({ type: 'added', id: createId(), title, date, categoryId, today, now });
      setAnnouncement(`Tâche ajoutée : ${title}`);
    },
    toggleTask: (task) => {
      dispatchWithMotion({ type: 'toggled', id: task.id, today, now: new Date().toISOString() });
      setAnnouncement(
        task.completedAt === null
          ? `Tâche terminée : ${task.title}`
          : `Tâche à faire : ${task.title}`,
      );
    },
    updateTask: (id, changes) => {
      const action: TasksAction = { type: 'updated', id, changes, today };
      // Seule la date peut déplacer la tâche.
      if ('date' in changes) dispatchWithMotion(action);
      else dispatch(action);
    },
    assignNewCategory: (taskId, name) => {
      const existing = findCategoryByName(state.categories, name);
      const categoryId = existing?.id ?? addCategory(name);
      dispatch({ type: 'updated', id: taskId, changes: { categoryId }, today });
      setAnnouncement(`${existing ? 'Catégorie choisie' : 'Catégorie créée'} : ${name.trim()}`);
    },
    addSubtask: (taskId, title) => {
      dispatch({ type: 'subtaskAdded', taskId, id: createId(), title });
      setAnnouncement(`Sous-tâche ajoutée : ${title.trim()}`);
    },
    updateSubtask: (taskId, id, changes) =>
      dispatch({ type: 'subtaskUpdated', taskId, id, changes }),
    deleteSubtask: (taskId, subtask) => {
      dispatch({ type: 'subtaskDeleted', taskId, id: subtask.id });
      setAnnouncement(`Sous-tâche supprimée : ${subtask.title}`);
    },
    moveSubtask: (taskId, id, overId) => dispatch({ type: 'subtaskMoved', taskId, id, overId }),
    moveTask: (id, overId) => dispatch({ type: 'reordered', id, overId }),
    deleteTask: (task) => {
      dispatchWithMotion({ type: 'deleted', id: task.id });
      setRemoved((previous) => [...previous, task]);
      setAnnouncement(`Tâche supprimée : ${task.title}. Ctrl+Z pour annuler.`);
    },
    undoDelete: () => {
      dispatchWithMotion({ type: 'restored', tasks: removed, today });
      setRemoved([]);
      setAnnouncement(removed.length > 1 ? 'Tâches rétablies' : 'Tâche rétablie');
    },
    forgetRemoved: () => setRemoved([]),
    addCategory: (name) => {
      addCategory(name);
      setAnnouncement(`Catégorie créée : ${name.trim()}`);
    },
    editCategory: (id, name, color) => {
      dispatch({ type: 'categoryEdited', id, name, color });
      setAnnouncement(`Catégorie modifiée : ${name.trim()}`);
    },
    deleteCategory: (category) => {
      dispatch({ type: 'categoryDeleted', id: category.id });
      setAnnouncement(`Catégorie supprimée : ${category.name}`);
    },
    mergeData: (data) => dispatch({ type: 'merged', data, today }),
    replaceData: (data) => {
      dispatch({ type: 'replaced', data, today });
      // Les suppressions annulables concernaient l'ancienne liste.
      setRemoved([]);
    },
  };

  return <TasksContext value={value}>{children}</TasksContext>;
}
