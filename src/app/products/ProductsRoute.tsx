import React from 'react';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import CatalogView, { getCatalogMetadata } from './CatalogView';
import ProductView, { getProductMetadata } from './ProductView';
import { resolveProductRoute } from '@/lib/productRoute';

export async function getProductsRouteMetadata(segments: string[]): Promise<Metadata> {
  const route = await resolveProductRoute(segments.join('/'));
  if (!route) return {};
  return route.type === 'product'
    ? getProductMetadata(route.slug)
    : getCatalogMetadata({ ...route.listing, indexable: route.indexable });
}

export default async function ProductsRoute({ segments }: { segments: string[] }) {
  const route = await resolveProductRoute(segments.join('/'));
  if (!route) notFound();

  if (route.type === 'product') {
    return <ProductView id={route.slug} categorySegment={route.categorySegment} />;
  }
  if (route.redirectTo) permanentRedirect(route.redirectTo);

  return <CatalogView {...route.listing} />;
}
