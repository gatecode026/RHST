import React from 'react';
import ProductsRoute, { getProductsRouteMetadata } from '../ProductsRoute';

export const dynamic = 'force-dynamic';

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
