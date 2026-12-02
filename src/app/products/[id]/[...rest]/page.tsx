import React from 'react';
import ProductsRoute, { getProductsRouteMetadata } from '../../ProductsRoute';

export const dynamic = 'force-dynamic';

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
