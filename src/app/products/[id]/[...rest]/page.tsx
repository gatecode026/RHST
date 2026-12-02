import React from 'react';
import ProductsRoute, { getProductsRouteMetadata } from '../../ProductsRoute';

// Cached page, regenerated in the background at most once an hour. Admin edits, purchases and new
// reviews refresh it immediately (see lib/revalidatePages.ts).
export const revalidate = 3600;

// Required for runtime caching (ISR) of dynamic routes: build nothing up front.
export async function generateStaticParams() {
  return [];
}

// Product pages and filtered or paginated listings. See src/lib/urls.ts for the URL shapes.
interface PageProps {
  params: Promise<{ id: string; rest: string[] }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { id, rest } = await params;
  return getProductsRouteMetadata([id, ...rest]);
}

export default async function NestedProductsPage({ params }: PageProps) {
  const { id, rest } = await params;
  return <ProductsRoute segments={[id, ...rest]} />;
}
