import { Check, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { CATEGORY_COLORS } from '../../lib/categoryColors';
import { CATEGORY_NAME_MAX_LENGTH, type Category } from '../../lib/storage';
import { useTasks } from '../tasks/tasksContext';
import { findCategoryByName, normalizeCategoryName } from './categoryRules';
import { colorStyles } from './colorStyles';

interface Props {
  category: Category;
  onDeleted: () => void;
}

export function CategoryRow({ category, onDeleted }: Props) {
  const { tasks, categories, editCategory, deleteCategory } = useTasks();
  const [name, setName] = useState(category.name);
  const [error, setError] = useState<string | null>(null);
  const [panel, setPanel] = useState<'colors' | 'delete' | null>(null);
  const usedBy = tasks.filter((task) => task.categoryId === category.id).length;
  const errorId = `category-error-${category.id}`;

  const rename = () => {
    const nextName = normalizeCategoryName(name);
    const homonym = findCategoryByName(categories, nextName);
    if (!nextName) setError('Écrivez un nom pour cette catégorie.');
    else if (homonym && homonym.id !== category.id) setError('Cette catégorie existe déjà.');
    else {
      setName(nextName);
      if (nextName !== category.name) editCategory(category.id, nextName, category.color);
    }
  };

  const remove = () => {
    deleteCategory(category);
    onDeleted();
  };

  return (
    <li className="py-2">
      <div className="flex items-center gap-1">
        <button
          type="button"
          aria-label={`Couleur de ${category.name} : ${colorStyles[category.color].label}`}
          aria-expanded={panel === 'colors'}
          title="Changer la couleur"
          onClick={() => setPanel(panel === 'colors' ? null : 'colors')}
          className="-ml-3 grid size-11 shrink-0 place-items-center rounded-lg transition-colors hover:bg-raised"
        >
          <span aria-hidden className={`size-4 rounded-full ${colorStyles[category.color].fill}`} />
        </button>
        <input
          value={name}
          maxLength={CATEGORY_NAME_MAX_LENGTH}
          autoComplete="off"
          aria-label={`Nom de la catégorie ${category.name}`}
          aria-invalid={error !== null}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => {
            setName(event.target.value);
            setError(null);
          }}
          onBlur={rename}
          onKeyDown={(event) => {
            if (event.key === 'Enter') rename();
          }}
          className="h-11 min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 text-[17px] transition-colors hover:border-control focus:border-control aria-invalid:border-high"
        />
        <button
          type="button"
          aria-label={`Supprimer ${category.name}`}
          title="Supprimer"
          onClick={() => (usedBy > 0 ? setPanel('delete') : remove())}
          className="-mr-3 grid size-11 shrink-0 place-items-center rounded-lg text-control transition-colors hover:bg-raised hover:text-text"
        >
          <Trash2 aria-hidden size={18} />
        </button>
      </div>

      {error && (
        <p id={errorId} className="pb-2 pl-10 text-sm text-high">
          {error}
        </p>
      )}

      {panel === 'colors' && (
        <fieldset className="-ml-3 grid grid-cols-4 justify-items-start sm:grid-cols-8">
          <legend className="sr-only">Couleur de {category.name}</legend>
          {CATEGORY_COLORS.map((color) => (
            <label
              key={color}
              title={colorStyles[color].label}
              className="grid size-11 cursor-pointer place-items-center rounded-lg transition-colors hover:bg-raised has-focus-visible:outline-2 has-focus-visible:outline-accent"
            >
              <input
                type="radio"
                name={`color-${category.id}`}
                aria-label={colorStyles[color].label}
                checked={category.color === color}
                onChange={() => editCategory(category.id, category.name, color)}
                className="sr-only"
              />
              <span
                aria-hidden
                className={`grid size-7 place-items-center rounded-full text-canvas ${colorStyles[color].fill}`}
              >
                {category.color === color && <Check size={16} strokeWidth={3} />}
              </span>
            </label>
          ))}
        </fieldset>
      )}

      {panel === 'delete' && (
        <div className="pb-2">
          <p role="alert" className="py-2 text-base leading-relaxed text-muted">
            {usedBy > 1
              ? `${usedBy} tâches utilisent cette catégorie. Elles seront conservées, sans catégorie.`
              : 'Une tâche utilise cette catégorie. Elle sera conservée, sans catégorie.'}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={remove}
              className="h-11 rounded-lg border border-control px-4 font-semibold transition-colors hover:bg-raised"
            >
              Supprimer la catégorie
            </button>
            <button
              type="button"
              onClick={() => setPanel(null)}
              className="h-11 rounded-lg px-4 text-muted transition-colors hover:bg-raised hover:text-text"
            >
              Annuler
            </button>
          </div>
        </div>
      )}
    </li>
  );
}
