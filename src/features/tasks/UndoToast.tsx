import { useEffect, useEffectEvent, useState } from 'react';
import { focusSoon } from '../../lib/focus';
import { useTasks } from './tasksContext';

const VISIBLE_MS = 8000;

export function UndoToast() {
  const { removed, undoDelete, forgetRemoved } = useTasks();
  const [paused, setPaused] = useState(false);
  const count = removed.length;
  const last = removed.at(-1);

  const undo = () => {
    if (last) focusSoon(`task-title-${last.id}`);
    setPaused(false);
    undoDelete();
  };
  const expire = useEffectEvent(forgetRemoved);
  const undoFromKeyboard = useEffectEvent(undo);

  useEffect(() => {
    if (count === 0 || paused) return;
    const timer = window.setTimeout(() => expire(), VISIBLE_MS);
    return () => window.clearTimeout(timer);
  }, [count, paused]);

  useEffect(() => {
    if (count === 0) return;
    const onKeyDown = (event: KeyboardEvent) => {
      const isUndo = (event.ctrlKey || event.metaKey) && !event.shiftKey && event.key === 'z';
      // Dans un champ de saisie, Ctrl+Z annule la frappe. Dans une fenêtre, le message est masqué.
      const typing =
        event.target instanceof Element &&
        event.target.closest('input:not([type="checkbox"]), textarea, dialog');
      if (!isUndo || typing) return;
      event.preventDefault();
      undoFromKeyboard();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [count]);

  if (!last) return null;

  return (
    <div
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="mx-5 mb-3 flex animate-appear items-center gap-2 rounded-xl border border-line bg-raised py-1 pr-1 pl-4 lg:fixed lg:inset-x-0 lg:bottom-8 lg:mx-auto lg:my-0 lg:w-max lg:max-w-md"
    >
      <p className="min-w-0 flex-1 truncate text-base">
        {count > 1 ? `${count} tâches supprimées` : `Supprimée : ${last.title}`}
      </p>
      <button
        type="button"
        onClick={undo}
        className="h-11 shrink-0 rounded-lg px-4 font-semibold text-accent transition-colors hover:bg-surface"
      >
        Annuler
      </button>
    </div>
  );
}
