import { ListChecks, StickyNote, Trash2 } from 'lucide-react';
import { Checkbox } from '../../components/Checkbox';
import type { SortableRowProps } from '../../components/SortableList';
import { formatShortDay } from '../../lib/dates';
import type { Task } from '../../lib/storage';
import { CategoryLabel } from '../categories/CategoryLabel';
import { PRIORITIES } from './priorities';
import { isRolledOver } from './taskRules';
import { useTasks } from './tasksContext';

interface Props extends SortableRowProps {
  task: Task;
  /** Appelé avant que la ligne quitte sa place, pour déplacer le focus. */
  onLeave: (id: string) => void;
  onOpen: (id: string) => void;
}

export function TaskRow({ task, onLeave, onOpen, handle, rowRef, style, lifted = false }: Props) {
  const { today, categories, toggleTask, deleteTask } = useTasks();
  const done = task.completedAt !== null;
  const titleId = `task-title-${task.id}`;

  const { subtasks } = task;
  const subtasksDone = subtasks.filter((subtask) => subtask.done).length;
  const priority = PRIORITIES.find(({ value }) => value === task.priority);
  const category = categories.find(({ id }) => id === task.categoryId);
  const marker = done ? undefined : priority?.marker;

  let detail: string | null = null;
  if (isRolledOver(task) && task.originalDate) {
    detail = `Reportée du ${formatShortDay(task.originalDate, today)}`;
  } else if (done && task.date) {
    detail = `Prévue le ${formatShortDay(task.date, today)}`;
  }

  return (
    <li
      ref={rowRef}
      data-task-id={task.id}
      style={style}
      className={`group/row flex min-h-14 items-start py-1.5 ${lifted ? 'relative z-10 rounded-xl bg-raised' : ''}`}
    >
      <Checkbox
        id={`task-check-${task.id}`}
        label={`Terminer ${task.title}`}
        checked={done}
        onChange={() => {
          onLeave(task.id);
          toggleTask(task);
        }}
      />
      <button
        id={titleId}
        type="button"
        aria-haspopup="dialog"
        onClick={() => onOpen(task.id)}
        className="min-h-11 min-w-0 flex-1 rounded-lg px-1.5 py-2.5 text-left"
      >
        <span className="sr-only">Ouvrir</span>{' '}
        <span
          className={`flex text-[17px] leading-6 ${done ? 'text-muted line-through decoration-control' : ''}`}
        >
          {marker && (
            <marker.Icon
              aria-hidden
              size={16}
              strokeWidth={2.5}
              className={`mt-1 mr-1.5 shrink-0 ${marker.className}`}
            />
          )}
          <span className="min-w-0 wrap-anywhere">{task.title}</span>
        </span>
        {marker && (
          <>
            {' '}
            <span className="sr-only">Priorité {priority?.label.toLowerCase()}</span>
          </>
        )}{' '}
        {(category || detail || task.note || subtasks.length > 0) && (
          <span className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm tabular-nums">
            {category && <CategoryLabel category={category} />}{' '}
            {detail && <span className="text-muted">{detail}</span>}{' '}
            {subtasks.length > 0 && (
              <span className="inline-flex items-center gap-1.5 text-muted">
                <ListChecks aria-hidden size={15} />
                <span aria-hidden>
                  {subtasksDone}/{subtasks.length}
                </span>
                <span className="sr-only">
                  Sous-tâches : {subtasksDone} sur {subtasks.length}
                </span>
              </span>
            )}{' '}
            {task.note && (
              <span className="text-muted">
                <StickyNote aria-hidden size={15} />
                <span className="sr-only">Avec une note</span>
              </span>
            )}
          </span>
        )}
      </button>
      {handle}
      <button
        type="button"
        aria-label={`Supprimer ${task.title}`}
        title="Supprimer"
        onClick={() => {
          onLeave(task.id);
          deleteTask(task);
        }}
        className="-mr-3 grid size-11 shrink-0 place-items-center rounded-lg text-control transition-colors hover:bg-raised hover:text-text"
      >
        <Trash2 aria-hidden size={18} />
      </button>
    </li>
  );
}
