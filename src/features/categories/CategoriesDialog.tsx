import { Tag } from 'lucide-react';
import { useRef, useState, type SubmitEvent } from 'react';
import { Modal } from '../../components/Modal';
import { CATEGORY_NAME_MAX_LENGTH } from '../../lib/storage';
import { useTasks } from '../tasks/tasksContext';
import { CategoryRow } from './CategoryRow';
import { findCategoryByName, normalizeCategoryName, sortCategories } from './categoryRules';

export function CategoriesDialog() {
  const { categories, addCategory, announcement } = useTasks();
  const nameRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const create = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!normalizeCategoryName(name)) setError('Écrivez un nom pour cette catégorie.');
    else if (findCategoryByName(categories, name)) setError('Cette catégorie existe déjà.');
    else {
      addCategory(name);
      setName('');
    }
    nameRef.current?.focus();
  };

  return (
    <Modal title="Catégories" Icon={Tag}>
      {categories.length > 0 ? (
        <ul className="mb-8 divide-y divide-line">
          {sortCategories(categories).map((category) => (
            <CategoryRow
              key={category.id}
              category={category}
              onDeleted={() => nameRef.current?.focus()}
            />
          ))}
        </ul>
      ) : (
        <p className="mb-8 text-base leading-relaxed text-muted">
          Aucune catégorie pour l’instant. Créez-en une ici, ou en modifiant une tâche.
        </p>
      )}

      <form noValidate onSubmit={create}>
        <div className="flex flex-wrap gap-3">
          <label htmlFor="new-category" className="sr-only">
            Nom de la nouvelle catégorie
          </label>
          <input
            ref={nameRef}
            id="new-category"
            value={name}
            maxLength={CATEGORY_NAME_MAX_LENGTH}
            autoComplete="off"
            placeholder="Nouvelle catégorie"
            aria-invalid={error !== null}
            aria-describedby={error ? 'new-category-error' : undefined}
            onChange={(event) => {
              setName(event.target.value);
              setError(null);
            }}
            className="h-11 min-w-0 flex-[1_1_10rem] rounded-lg border border-control bg-transparent px-3 text-base placeholder:text-muted aria-invalid:border-high"
          />
          <button
            type="submit"
            className="h-11 rounded-lg border border-control px-4 font-semibold transition-colors hover:bg-raised"
          >
            Créer la catégorie
          </button>
        </div>
        {error && (
          <p id="new-category-error" className="mt-2 text-sm text-high">
            {error}
          </p>
        )}
      </form>

      {/* Le reste de la page est inerte tant que la fenêtre est ouverte. */}
      <p aria-live="polite" className="sr-only">
        {announcement}
      </p>
    </Modal>
  );
}
