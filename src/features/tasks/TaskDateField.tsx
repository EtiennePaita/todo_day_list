import { useRef, useState } from 'react';
import { DateField } from '../../components/DateField';
import type { Task } from '../../lib/storage';
import { isDateAllowed } from './tasksReducer';
import { useTasks } from './tasksContext';

export function TaskDateField({ task }: { task: Task }) {
  const { today, updateTask } = useTasks();
  const inputRef = useRef<HTMLInputElement>(null);
  // Saisie refusée ou en cours : taper une année passe par 0002, 0020, 0202…
  const [draft, setDraft] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const change = (value: string) => {
    setError(null);
    const isIncomplete = inputRef.current?.validity.badInput ?? false;
    if (isIncomplete || !isDateAllowed(value || null, today, task.date)) {
      setDraft(value);
      return;
    }
    setDraft(null);
    updateTask(task.id, { date: value || null });
  };

  const check = () => {
    if (inputRef.current?.validity.badInput) {
      setError('Date incomplète : la précédente est conservée.');
    } else if (draft !== null) {
      setError('Choisissez aujourd’hui ou un jour à venir. La date précédente est conservée.');
    }
  };

  return (
    <div>
      <p aria-hidden className="mb-2 text-sm text-muted">
        Date
      </p>
      <DateField
        inputRef={inputRef}
        label="Date (facultative)"
        value={draft ?? task.date ?? ''}
        min={today}
        error={error}
        onChange={change}
        onBlur={check}
      />
    </div>
  );
}
