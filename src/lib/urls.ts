/**
 * Single source of truth for public URLs. Safe to import from client and server code.
 *
 *   /products                          /suppliers
 *   /products/page/2                   /suppliers/page/2
 *   /products/<category>               /suppliers/<category>
 *   /products/<category>/page/2        /suppliers/<category>/page/2
 *   /products/<category>/<product>
 *   /products/<category>/brand/<brand>/supplier/<supplier>/page/2
 *   /suppliers/<category>/state/<state>/page/2
 *   /blog/<title>
 *   /blog/category/<category>/page/2        /blog/tag/<tag>
 *
 * Price, sort and search stay in the query string: they reorder or narrow a page
 * rather than being pages of their own.
 */

/** Categories linked from the site that may not exist in the `categories` collection. */
export const LEGACY_PRODUCT_CATEGORIES = ['Hardware', 'Gaming Products', 'Office Equipment', 'Computer Access'];

export const SUPPLIER_CATEGORIES = [
  "Speaker's",
  'Laptops & Computers',
  'Television',
  'Electronics',
  'Camera',
  'Storage Devices',
  'Keyboard & Mouse'
];

/** "Laptops & Computers" -> "laptops-computers", "Speaker's" -> "speakers" */
export function slugify(value: string | null | undefined): string {
  return String(value || '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const SUPPLIER_STATES = [
  'Maharashtra',
  'Delhi',
  'Karnataka',
  'Gujarat',
  'Tamil Nadu',
  'Telangana',
  'Rajasthan',
  'Uttar Pradesh',
  'Punjab',
  'Haryana',
  'West Bengal'
];

type Filter = string | null | undefined;

// Builds /base/<category>/<key>/<value>.../page/<n>?<query>. "All" and defaults are left out.
function listingPath(
  base: string,
  category: Filter,
  pairs: [string, Filter][],
  page: number,
  query: [string, Filter][]
): string {
  const used = (value: Filter): value is string => !!value && value !== 'All';

  let path = base;
  if (used(category)) path += `/${slugify(category)}`;
  for (const [key, value] of pairs) {
    if (used(value)) path += `/${key}/${slugify(value)}`;
  }
  if (page > 1) path += `/page/${page}`;

  const params = new URLSearchParams();
  for (const [key, value] of query) {
    if (used(value) && value !== 'default') params.set(key, value);
  }
  const queryString = params.toString();
  return queryString ? `${path}?${queryString}` : path;
}

export interface ProductFilters {
  brand?: Filter;
  supplier?: Filter;
  price?: Filter;
  sort?: Filter;
  search?: Filter;
}

export function productListPath(category?: Filter, page = 1, filters: ProductFilters = {}): string {
  const { brand, supplier, price, sort, search } = filters;
  return listingPath('/products', category, [['brand', brand], ['supplier', supplier]], page, [
    ['price', price],
    ['sort', sort],
    ['search', search]
  ]);
}

export interface SupplierFilters {
  state?: Filter;
  sort?: Filter;
  q?: Filter;
}

export function supplierListPath(category?: Filter, page = 1, filters: SupplierFilters = {}): string {
  const { state, sort, q } = filters;
  return listingPath('/suppliers', category, [['state', state]], page, [
    ['sort', sort === 'rating' ? null : sort],
    ['q', q]
  ]);
}

export interface BlogFilters {
  category?: Filter;
  tag?: Filter;
  sort?: Filter;
  search?: Filter;
}

export function blogListPath(page = 1, { category, tag, sort, search }: BlogFilters = {}): string {
  return listingPath('/blog', null, [['category', category], ['tag', tag]], page, [
    ['sort', sort === 'latest' ? null : sort],
    ['search', search]
  ]);
}

export function productPath(product: { slug?: string | null; id?: unknown; category?: string | null }): string {
  const slug = product.slug || String(product.id);
  const category = slugify(product.category);
  return category ? `/products/${category}/${slug}` : `/products/${slug}`;
}

export function blogPath(post: { title?: string | null; id?: unknown; _id?: unknown }): string {
  return `/blog/${slugify(post.title) || String(post.id || post._id)}`;
}

/** Parses "2" from a /page/2 segment. Returns null for anything that is not a positive integer. */
export function parsePageNumber(value: string | undefined): number | null {
  return value && /^[1-9]\d{0,5}$/.test(value) ? Number(value) : null;
}

export interface ListingRoute {
  categorySlug: string | null;
  /** Values of the /<key>/<value> pairs, by key */
  filters: Record<string, string>;
  page: number;
  hasPageSegment: boolean;
}

/**
 * Reads the path segments that follow the base (such as /products) of a listing URL.
 * `keys` are the allowed filter keys, in order. Returns null if the segments are not a listing.
 */
export function parseListingSegments(segments: string[], keys: string[], allowCategory = true): ListingRoute | null {
  const rest = [...segments];
  const reserved = [...keys, 'page'];
  const route: ListingRoute = { categorySlug: null, filters: {}, page: 1, hasPageSegment: false };

  if (allowCategory && rest.length && !reserved.includes(rest[0])) {
    route.categorySlug = rest.shift()!;
  }
  for (const key of keys) {
    if (rest[0] === key) {
      if (!rest[1]) return null;
      route.filters[key] = rest[1];
      rest.splice(0, 2);
    }
  }
  if (rest[0] === 'page') {
    const page = parsePageNumber(rest[1]);
    if (!page) return null;
    route.page = page;
    route.hasPageSegment = true;
    rest.splice(0, 2);
  }
  return rest.length === 0 ? route : null;
}

export const PRODUCT_FILTER_KEYS = ['brand', 'supplier'];
export const SUPPLIER_FILTER_KEYS = ['state'];
export const BLOG_FILTER_KEYS = ['category', 'tag'];

function fromPathname(pathname: string, keys: string[], allowCategory = true): ListingRoute {
  const segments = pathname.split('/').filter(Boolean).slice(1);
  return (
    parseListingSegments(segments, keys, allowCategory) ||
    { categorySlug: null, filters: {}, page: 1, hasPageSegment: false }
  );
}

export const parseProductPathname = (pathname: string) => fromPathname(pathname, PRODUCT_FILTER_KEYS);
export const parseSupplierPathname = (pathname: string) => fromPathname(pathname, SUPPLIER_FILTER_KEYS);
export const parseBlogPathname = (pathname: string) => fromPathname(pathname, BLOG_FILTER_KEYS, false);

export function findCategoryName(slug: string, names: string[]): string | null {
  return names.find((name) => slugify(name) === slug) || null;
}
