import { useState, type SubmitEvent } from 'react';
import { DateField } from '../../components/DateField';
import { TITLE_MAX_LENGTH } from '../../lib/storage';
import { CategoryPicker } from '../categories/CategoryPicker';
import { useTasks } from './tasksContext';
import { useTaskForm } from './useTaskForm';

export function AddTaskForm() {
  const { today, categories, addTask } = useTasks();
  const { titleRef, dateRef, ...form } = useTaskForm(today);
  // Conservée après l'ajout, pour enchaîner les tâches d'une même catégorie.
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  // Sur mobile, la barre reste sur une ligne tant qu'on ne s'en sert pas.
  const expanded = focused || pickerOpen || form.title !== '' || form.date !== '';

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const values = form.validate();
    if (!values) return;
    addTask(values.title, values.date, categoryId);
    form.reset();
    titleRef.current?.focus();
  };

  return (
    <form
      noValidate
      aria-label="Ajouter une tâche"
      onSubmit={submit}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      className="relative flex flex-col gap-3 border-t border-line bg-surface px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:flex-row lg:items-start lg:rounded-2xl lg:border-0 lg:p-3"
    >
      <div className="min-w-0 flex-1">
        <label htmlFor="new-task-title" className="sr-only">
          Titre de la tâche
        </label>
        <input
          ref={titleRef}
          id="new-task-title"
          value={form.title}
          maxLength={TITLE_MAX_LENGTH}
          autoComplete="off"
          enterKeyHint="done"
          placeholder="Ajouter une tâche"
          aria-invalid={form.titleError !== null}
          aria-describedby={form.titleError ? 'new-task-title-error' : undefined}
          onChange={(event) => form.changeTitle(event.target.value)}
          className="h-11 w-full rounded-lg bg-transparent px-3 text-[17px] placeholder:text-muted"
        />
        {form.titleError && (
          <p id="new-task-title-error" className="px-3 pt-1 text-sm text-high">
            {form.titleError}
          </p>
        )}
      </div>
      <div
        className={`${expanded ? 'flex' : 'hidden'} flex-wrap items-start gap-3 lg:flex lg:flex-nowrap`}
      >
        <CategoryPicker
          categories={categories}
          selectedId={categoryId}
          open={pickerOpen}
          onSelect={setCategoryId}
          onOpenChange={setPickerOpen}
        />
        <DateField
          inputRef={dateRef}
          label="Date (facultative)"
          value={form.date}
          min={today}
          error={form.dateError}
          onChange={form.changeDate}
        />
        <button
          type="submit"
          className="ml-auto h-11 shrink-0 rounded-lg bg-accent px-4 text-base font-semibold text-canvas transition-opacity hover:opacity-90"
        >
          Ajouter la tâche
        </button>
      </div>
    </form>
  );
}
