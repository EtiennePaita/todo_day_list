import { Trash2, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Checkbox } from '../../components/Checkbox';
import { ChoiceChip } from '../../components/ChoiceChip';
import { Dialog } from '../../components/Dialog';
import { TitleField } from '../../components/TitleField';
import type { Task } from '../../lib/storage';
import { PRIORITIES } from './priorities';
import { SubtaskList } from './SubtaskList';
import { TaskCategoryField } from './TaskCategoryField';
import { TaskDateField } from './TaskDateField';
import { TaskNoteField } from './TaskNoteField';
import { useTasks } from './tasksContext';

interface Props {
  task: Task;
  /** Reçoit l'identifiant de l'élément auquel rendre le focus. */
  onClose: (focusId: string) => void;
}

export function TaskDialog({ task, onClose }: Props) {
  const { toggleTask, updateTask, deleteTask, announcement, loadStatus, saveFailed } = useTasks();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const notSaved = saveFailed || loadStatus === 'blocked';

  useEffect(() => {
    if (dialogRef.current?.open) return;
    dialogRef.current?.showModal();
    // Pas sur le titre : le clavier du téléphone s'ouvrirait pour une simple lecture.
    closeRef.current?.focus();
  }, []);

  return (
    <Dialog
      ref={dialogRef}
      aria-label={`Tâche : ${task.title}`}
      onClose={() => onClose(`task-title-${task.id}`)}
      className="max-h-none max-w-none max-sm:h-[calc(100dvh-1.5rem)] max-sm:w-[calc(100vw-1.5rem)] sm:max-h-[calc(100dvh-4rem)] sm:w-[min(42rem,calc(100vw-4rem))]"
    >
      <div className="sticky top-0 z-20 flex items-center justify-between gap-4 bg-surface px-5 pt-3 pb-2 sm:px-10 sm:pt-6">
        <p className={`text-sm ${notSaved ? 'text-high' : 'text-muted'}`}>
          {notSaved ? 'Modifications non enregistrées' : 'Enregistrement automatique'}
        </p>
        <button
          ref={closeRef}
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Fermer"
          title="Fermer"
          className="-mr-3 grid size-11 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-raised hover:text-text"
        >
          <X aria-hidden size={20} />
        </button>
      </div>

      <div className="flex flex-col gap-8 px-5 pb-6 sm:px-10 sm:pb-10">
        <div className="flex items-start gap-1">
          <Checkbox
            label={`Terminer ${task.title}`}
            checked={task.completedAt !== null}
            onChange={() => toggleTask(task)}
          />
          <TitleField
            label="Titre de la tâche"
            value={task.title}
            onSave={(title) => updateTask(task.id, { title })}
            className="py-1.5 font-display text-2xl leading-8 font-semibold tracking-tight"
          />
        </div>

        <TaskCategoryField task={task} />

        <div className="flex flex-wrap gap-x-12 gap-y-8">
          <TaskDateField task={task} />
          <fieldset>
            <legend className="mb-2 text-sm text-muted">Priorité</legend>
            <div className="flex flex-wrap gap-2">
              {PRIORITIES.map(({ value, label, marker }) => (
                <ChoiceChip
                  key={value}
                  name="task-priority"
                  checked={task.priority === value}
                  onSelect={() => updateTask(task.id, { priority: value })}
                >
                  {marker && <marker.Icon aria-hidden size={16} className={marker.className} />}
                  {label}
                </ChoiceChip>
              ))}
            </div>
          </fieldset>
        </div>

        <TaskNoteField task={task} />
        <SubtaskList task={task} />

        <button
          type="button"
          onClick={() => {
            deleteTask(task);
            onClose(task.date === null ? 'undated-heading' : 'dated-heading');
          }}
          className="-mx-3 flex h-11 items-center gap-2 self-start rounded-lg px-3 text-muted transition-colors hover:bg-raised hover:text-high"
        >
          <Trash2 aria-hidden size={18} />
          Supprimer la tâche
        </button>
      </div>

      {/* Le reste de la page est inerte tant que la fenêtre est ouverte. */}
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </Dialog>
  );
}
