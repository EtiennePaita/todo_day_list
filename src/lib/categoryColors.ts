export const CATEGORY_COLORS = [
  'sage',
  'lavender',
  'butter',
  'mint',
  'rose',
  'sky',
  'sand',
  'lilac',
] as const;

export type CategoryColor = (typeof CATEGORY_COLORS)[number];

/** Première couleur parmi les moins utilisées, pour distinguer au mieux les catégories. */
export function pickColor(categories: { color: CategoryColor }[]): CategoryColor {
  const uses = (color: CategoryColor) =>
    categories.filter((category) => category.color === color).length;
  return CATEGORY_COLORS.reduce((best, color) => (uses(color) < uses(best) ? color : best));
}
