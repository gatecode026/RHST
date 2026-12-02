import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { isNonItCategory, isNonItSlug, get410GoneHtml } from '@/lib/nonItFilter';
import { blogListPath, parsePageNumber, productListPath, supplierListPath } from '@/lib/urls';

// Query parameters that used to carry what is now part of the path
const LEGACY_QUERY_KEYS: Record<string, string[]> = {
  '/products': ['category', 'brand', 'seller', 'page'],
  '/suppliers': ['category', 'state', 'page'],
  '/blog': ['tag'],
};

export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // 1. Old query-string listing URLs move permanently to clean paths
  // Example: /products?category=Keyboard%20%26%20Mouse&page=2 -> /products/keyboard-mouse/page/2
  const legacyKeys = LEGACY_QUERY_KEYS[pathname];
  if (legacyKeys?.some((key) => searchParams.has(key))) {
    const get = (key: string) => (legacyKeys.includes(key) ? searchParams.get(key) : null);

    // Obsolete non-IT categories go to the unfiltered listing
    const rawCategory = get('category');
    const category = rawCategory && !isNonItCategory(rawCategory) ? rawCategory : null;
    const page = parsePageNumber(get('page') || undefined) || 1;

    const cleanPath =
      pathname === '/products'
        ? productListPath(category, page, { brand: get('brand'), supplier: get('seller') })
        : pathname === '/suppliers'
          ? supplierListPath(category, page, { state: get('state') })
          : blogListPath(1, { tag: get('tag') });

    const redirectUrl = new URL(cleanPath, request.url);
    // Preserve any other parameters, such as sort order, search terms or campaign tags
    searchParams.forEach((value, key) => {
      if (!legacyKeys.includes(key)) redirectUrl.searchParams.append(key, value);
    });

    return NextResponse.redirect(redirectUrl, {
      status: 301,
      headers: {
        'Cache-Control': 'public, max-age=86400, s-maxage=86400',
      },
    });
  }

  // 2. Intercept deleted non-IT product slugs under /products/:slug or /products/:category/:slug
  // Example: /products/women-beige-textured-short-sleeves-casual-shirt -> 410 Gone
  if (pathname.startsWith('/products/')) {
    const segments = pathname.split('/').filter(Boolean).slice(1);
    // Filtered and paginated listings are not product addresses
    const isListing = segments.some((segment) => ['brand', 'supplier', 'page'].includes(segment));
    const slug = isListing ? '' : segments[segments.length - 1];

    if (slug && isNonItSlug(slug)) {
      return new NextResponse(get410GoneHtml(), {
        status: 410,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'X-Robots-Tag': 'noindex, nofollow, gone',
          'Cache-Control': 'public, max-age=86400, s-maxage=86400',
        },
      });
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Legacy ?query listing URLs only need this middleware when one of the old filter keys is present
    // (check 1 above), so plain visits to those pages do not invoke it at all.
    { source: '/products', has: [{ type: 'query', key: 'category' }] },
    { source: '/products', has: [{ type: 'query', key: 'brand' }] },
    { source: '/products', has: [{ type: 'query', key: 'seller' }] },
    { source: '/products', has: [{ type: 'query', key: 'page' }] },
    { source: '/suppliers', has: [{ type: 'query', key: 'category' }] },
    { source: '/suppliers', has: [{ type: 'query', key: 'state' }] },
    { source: '/suppliers', has: [{ type: 'query', key: 'page' }] },
    { source: '/blog', has: [{ type: 'query', key: 'tag' }] },
    // Every product slug must be checked for the 410 Gone rule (check 2 above).
    '/products/:path+',
  ],
};
