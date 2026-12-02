import { cache } from 'react';
import { getInitialCategories } from '@/lib/serverData';
import { isNonItCategory } from '@/lib/nonItFilter';
import { LEGACY_PRODUCT_CATEGORIES, findCategoryName } from '@/lib/urls';

/**
 * Maps a URL segment such as "keyboard-mouse" to its category name.
 * Returns null when the segment is not a category (it may be a product slug).
 */
export const resolveProductCategory = cache(async (segment: string) => {
  const categories = await getInitialCategories();
  const names: string[] = categories.map((c: any) => c.name).filter((name: string) => !isNonItCategory(name));

  const name = findCategoryName(segment, names);
  if (name) return { name, indexable: true };

  // Still linked from the site, so keep the (empty) listing but leave it out of search results
  const legacy = findCategoryName(segment, LEGACY_PRODUCT_CATEGORIES);
  return legacy ? { name: legacy, indexable: false } : null;
});
