import type { Category } from '../../lib/storage';
import { colorStyles } from './colorStyles';

interface Props {
  category: Category;
  /** Garde le nom sur une ligne. */
  truncate?: boolean;
}

export function CategoryLabel({ category, truncate = false }: Props) {
  const { fill, text } = colorStyles[category.color];
  return (
    <span className={`inline-flex min-w-0 items-baseline gap-2 ${text}`}>
      <span aria-hidden className={`size-2.5 shrink-0 rounded-full ${fill}`} />
      <span className={truncate ? 'truncate' : 'wrap-anywhere'}>{category.name}</span>
    </span>
  );
}
