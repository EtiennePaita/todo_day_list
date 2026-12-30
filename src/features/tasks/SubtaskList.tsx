import { Trash2 } from 'lucide-react';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Checkbox } from '../../components/Checkbox';
import { SortableList, type SortableRowProps } from '../../components/SortableList';
import { TitleField } from '../../components/TitleField';
import { focusSoon } from '../../lib/focus';
import { TITLE_MAX_LENGTH, type Subtask, type Task } from '../../lib/storage';
import { useTasks } from './tasksContext';

const NEW_SUBTASK_ID = 'new-subtask';

export function SubtaskList({ task }: { task: Task }) {
  const { addSubtask, updateSubtask, deleteSubtask, moveSubtask } = useTasks();
  const [title, setTitle] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const { subtasks } = task;
  const done = subtasks.filter((subtask) => subtask.done).length;

  const add = () => {
    if (title.trim()) addSubtask(task.id, title);
    setTitle('');
  };
  // Un titre tapé sans être validé n'est pas perdu à la fermeture.
  const addPending = useEffectEvent(() => {
    if (title.trim()) addSubtask(task.id, title);
  });
  useEffect(() => () => addPending(), []);

  const remove = (subtask: Subtask) => {
    const index = subtasks.indexOf(subtask);
    const neighbour = subtasks[index + 1] ?? subtasks[index - 1];
    deleteSubtask(task.id, subtask);
    focusSoon(neighbour ? `subtask-check-${neighbour.id}` : NEW_SUBTASK_ID);
  };

  return (
    <section aria-labelledby="subtasks-heading">
      <h2 id="subtasks-heading" className="mb-2 text-sm text-muted tabular-nums">
        Sous-tâches
        {subtasks.length > 0 && ` : ${done} sur ${subtasks.length}`}
      </h2>
      {subtasks.length > 0 && (
        <SortableList
          items={subtasks}
          onMove={(id, overId) => moveSubtask(task.id, id, overId)}
          renderRow={(subtask, row) => (
            <SubtaskRow
              subtask={subtask}
              {...row}
              onToggle={() => updateSubtask(task.id, subtask.id, { done: !subtask.done })}
              onRename={(next) => updateSubtask(task.id, subtask.id, { title: next })}
              onDelete={() => remove(subtask)}
            />
          )}
        />
      )}
      <form
        className="mt-3 flex flex-wrap gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          add();
          inputRef.current?.focus();
        }}
      >
        <input
          ref={inputRef}
          id={NEW_SUBTASK_ID}
          type="text"
          aria-label="Nouvelle sous-tâche"
          value={title}
          maxLength={TITLE_MAX_LENGTH}
          autoComplete="off"
          enterKeyHint="done"
          placeholder="Nouvelle sous-tâche"
          onChange={(event) => setTitle(event.target.value)}
          className="h-11 min-w-0 flex-[1_1_12rem] rounded-lg border border-control bg-transparent px-3 text-base placeholder:text-muted"
        />
        <button
          type="submit"
          className="h-11 rounded-lg border border-control px-4 font-semibold transition-colors hover:bg-raised"
        >
          Ajouter la sous-tâche
        </button>
      </form>
    </section>
  );
}

interface RowProps extends SortableRowProps {
  subtask: Subtask;
  onToggle: () => void;
  onRename: (title: string) => void;
  onDelete: () => void;
}

function SubtaskRow({
  subtask,
  onToggle,
  onRename,
  onDelete,
  rowRef,
  style,
  lifted,
  handle,
}: RowProps) {
  return (
    <li
      ref={rowRef}
      style={style}
      className={`group/row flex items-start py-1 ${lifted ? 'relative z-10 rounded-xl bg-raised' : ''}`}
    >
      <Checkbox
        id={`subtask-check-${subtask.id}`}
        label={`Terminer ${subtask.title}`}
        checked={subtask.done}
        onChange={onToggle}
      />
      <TitleField
        label={`Titre de la sous-tâche ${subtask.title}`}
        value={subtask.title}
        onSave={onRename}
        className={`py-2.5 text-base leading-[1.375rem] ${subtask.done ? 'text-muted line-through decoration-control' : ''}`}
      />
      {handle}
      <button
        type="button"
        aria-label={`Supprimer ${subtask.title}`}
        title="Supprimer"
        onClick={onDelete}
        className="-mr-3 grid size-11 shrink-0 place-items-center rounded-lg text-control transition-colors hover:bg-raised hover:text-text"
      >
        <Trash2 aria-hidden size={18} />
      </button>
    </li>
  );
}
