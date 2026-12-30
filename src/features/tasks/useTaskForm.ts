import { useRef, useState } from 'react';
import type { Day } from '../../lib/dates';
import { isDateAllowed, normalizeTitle } from './tasksReducer';

/** Champs et contrôles de la barre d'ajout. */
export function useTaskForm(today: Day) {
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [titleError, setTitleError] = useState<string | null>(null);
  const [dateError, setDateError] = useState<string | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);

  const validate = (): { title: string; date: Day | null } | null => {
    const nextTitleError = normalizeTitle(title) ? null : 'Écrivez un titre pour cette tâche.';
    let nextDateError: string | null = null;
    if (dateRef.current?.validity.badInput) {
      nextDateError = 'Complétez la date ou effacez-la.';
    } else if (!isDateAllowed(date || null, today)) {
      nextDateError = 'Choisissez aujourd’hui ou un jour à venir.';
    }
    setTitleError(nextTitleError);
    setDateError(nextDateError);
    if (nextTitleError) titleRef.current?.focus();
    else if (nextDateError) dateRef.current?.focus();
    return nextTitleError || nextDateError
      ? null
      : { title: normalizeTitle(title), date: date || null };
  };

  return {
    title,
    date,
    titleError,
    dateError,
    titleRef,
    dateRef,
    validate,
    changeTitle: (value: string) => {
      setTitle(value);
      setTitleError(null);
    },
    changeDate: (value: string) => {
      setDate(value);
      setDateError(null);
    },
    reset: () => {
      setTitle('');
      setDate('');
      setTitleError(null);
      setDateError(null);
    },
  };
}
