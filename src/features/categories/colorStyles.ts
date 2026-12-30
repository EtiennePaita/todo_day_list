import type { CategoryColor } from '../../lib/categoryColors';

/** Classes écrites en entier : Tailwind ne détecte pas les noms composés à la volée. */
export const colorStyles: Record<CategoryColor, { label: string; fill: string; text: string }> = {
  sage: { label: 'Sauge', fill: 'bg-cat-sage', text: 'text-cat-sage' },
  mint: { label: 'Menthe', fill: 'bg-cat-mint', text: 'text-cat-mint' },
  sky: { label: 'Ciel', fill: 'bg-cat-sky', text: 'text-cat-sky' },
  lavender: { label: 'Lavande', fill: 'bg-cat-lavender', text: 'text-cat-lavender' },
  lilac: { label: 'Lilas', fill: 'bg-cat-lilac', text: 'text-cat-lilac' },
  rose: { label: 'Rose', fill: 'bg-cat-rose', text: 'text-cat-rose' },
  butter: { label: 'Beurre', fill: 'bg-cat-butter', text: 'text-cat-butter' },
  sand: { label: 'Sable', fill: 'bg-cat-sand', text: 'text-cat-sand' },
};
