import { cache } from 'react';
import { resolveProductCategory } from '@/lib/categories';
import { findProductValues, findSupplierName } from '@/lib/facetSlugs';
import { PRODUCT_FILTER_KEYS, parseListingSegments, productListPath } from '@/lib/urls';

const RESERVED = [...PRODUCT_FILTER_KEYS, 'page'];

/**
 * Decides what a URL below /products/ shows. `path` is the part after /products/.
 * Returns null when nothing exists there.
 */
export const resolveProductRoute = cache(async (path: string) => {
  const segments = path.split('/');

  // /products/<category>/<product>
  if (segments.length === 2 && !segments.some((segment) => RESERVED.includes(segment))) {
    return { type: 'product' as const, categorySegment: segments[0], slug: segments[1] };
  }

  const route = parseListingSegments(segments, PRODUCT_FILTER_KEYS);
  const category = route?.categorySlug ? await resolveProductCategory(route.categorySlug) : null;

  // A single unknown segment is an old product URL, which is redirected to its new address
  if (segments.length === 1 && !category && !route?.hasPageSegment) {
    return { type: 'product' as const, categorySegment: undefined, slug: segments[0] };
  }
  if (!route || (route.categorySlug && !category)) return null;

  const { brand: brandSlug, supplier: supplierSlug } = route.filters;

  let brand;
  if (brandSlug) {
    const names = await findProductValues('brand', brandSlug);
    if (names.length === 0) return null;
    brand = { slug: brandSlug, names };
  }

  let supplier;
  if (supplierSlug) {
    let names = await findProductValues('sellerName', supplierSlug);
    let hasProducts = true;
    if (names.length === 0) {
      const registered = await findSupplierName(supplierSlug);
      if (!registered) return null;
      names = [registered];
      hasProducts = false;
    }
    supplier = { slug: supplierSlug, names, hasProducts };
  }

  const name = category?.name || 'All';
  return {
    type: 'listing' as const,
    listing: { category: name, page: route.page, brand, supplier },
    indexable: (category?.indexable ?? true) && (supplier?.hasProducts ?? true),
    // /page/1 duplicates the address without it
    redirectTo: route.hasPageSegment && route.page === 1
      ? productListPath(name, 1, { brand: brandSlug, supplier: supplierSlug })
      : null,
  };
});
