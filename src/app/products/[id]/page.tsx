import React from 'react';
import ProductsRoute, { getProductsRouteMetadata } from '../ProductsRoute';

// Cached page, regenerated in the background at most once an hour. Admin edits, purchases and new
// reviews refresh it immediately (see lib/revalidatePages.ts). The hourly window is only a safety net
// for changes made outside the app (e.g. direct database scripts).
export const revalidate = 3600;

// Required for runtime caching (ISR) of dynamic routes: build nothing up front,
// each page is rendered and cached the first time it is visited.
export async function generateStaticParams() {
  return [];
}

// /products/<category>, or an old product URL
interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  return getProductsRouteMetadata([(await params).id]);
}

export default async function ProductsSegmentPage({ params }: PageProps) {
  return <ProductsRoute segments={[(await params).id]} />;
}
