import { useId, type ReactNode } from 'react';
import { ChoiceChip } from '../../components/ChoiceChip';
import type { Category } from '../../lib/storage';
import { CategoryLabel } from './CategoryLabel';
import { sortCategories } from './categoryRules';

interface Props {
  categories: Category[];
  /** `null` : aucune catégorie. `undefined` : rien de coché. */
  selectedId: string | null | undefined;
  onSelect: (id: string | null) => void;
  children?: ReactNode;
}

export function CategoryChoices({ categories, selectedId, onSelect, children }: Props) {
  const name = useId();

  return (
    <div className="flex flex-wrap gap-2">
      <ChoiceChip name={name} checked={selectedId === null} onSelect={() => onSelect(null)}>
        Aucune
      </ChoiceChip>
      {sortCategories(categories).map((category) => (
        <ChoiceChip
          key={category.id}
          name={name}
          checked={selectedId === category.id}
          onSelect={() => onSelect(category.id)}
        >
          <CategoryLabel category={category} />
        </ChoiceChip>
      ))}
      {children}
    </div>
  );
}
