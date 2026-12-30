import { useState } from 'react';
import { CATEGORY_NAME_MAX_LENGTH, type Task } from '../../lib/storage';
import { CategoryChoices } from '../categories/CategoryChoices';
import { normalizeCategoryName } from '../categories/categoryRules';
import { useTasks } from './tasksContext';

export function TaskCategoryField({ task }: { task: Task }) {
  const { categories, updateTask, assignNewCategory } = useTasks();
  const [name, setName] = useState('');
  const canCreate = normalizeCategoryName(name) !== '';

  const create = () => {
    if (!canCreate) return;
    assignNewCategory(task.id, name);
    setName('');
  };

  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm text-muted">Catégorie</legend>
      <CategoryChoices
        categories={categories}
        selectedId={categories.some(({ id }) => id === task.categoryId) ? task.categoryId : null}
        onSelect={(categoryId) => updateTask(task.id, { categoryId })}
      >
        <input
          type="text"
          aria-label="Nouvelle catégorie"
          value={name}
          maxLength={CATEGORY_NAME_MAX_LENGTH}
          autoComplete="off"
          enterKeyHint="done"
          placeholder="Nouvelle catégorie"
          onChange={(event) => setName(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.nativeEvent.isComposing) create();
          }}
          className="h-11 w-48 max-w-full rounded-lg border border-control bg-transparent px-3 text-base placeholder:text-muted"
        />
        {canCreate && (
          <button
            type="button"
            onClick={create}
            className="h-11 rounded-lg border border-control px-4 font-semibold transition-colors hover:bg-raised"
          >
            Créer la catégorie
          </button>
        )}
      </CategoryChoices>
    </fieldset>
  );
}
