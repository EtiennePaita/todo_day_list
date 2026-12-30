import { CATEGORY_NAME_MAX_LENGTH, type Category } from '../../lib/storage';

export function normalizeCategoryName(name: string): string {
  return name.trim().replace(/\s+/g, ' ').slice(0, CATEGORY_NAME_MAX_LENGTH).trim();
}

/** Compare sans tenir compte de la casse. */
export function findCategoryByName(categories: Category[], name: string): Category | undefined {
  const wanted = normalizeCategoryName(name).toLocaleLowerCase('fr');
  return categories.find((category) => category.name.toLocaleLowerCase('fr') === wanted);
}

export function sortCategories(categories: Category[]): Category[] {
  return [...categories].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
}
