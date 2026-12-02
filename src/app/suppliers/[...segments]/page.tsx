import React from 'react';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import SuppliersView, { getSuppliersMetadata } from '../SuppliersView';
import { SUPPLIER_CATEGORIES, SUPPLIER_FILTER_KEYS, SUPPLIER_STATES, findCategoryName, parseListingSegments, supplierListPath } from '@/lib/urls';

export const dynamic = 'force-dynamic';

// /suppliers/<category>/state/<state>/page/<number>, with each part optional
interface PageProps {
  params: Promise<{ segments: string[] }>;
}

async function parseRoute({ params }: PageProps) {
  const route = parseListingSegments((await params).segments, SUPPLIER_FILTER_KEYS);
  if (!route) return null;

  const category = route.categorySlug ? findCategoryName(route.categorySlug, SUPPLIER_CATEGORIES) : 'All';
  const state = route.filters.state ? findCategoryName(route.filters.state, SUPPLIER_STATES) : 'All';
  if (!category || !state) return null;

  return { category, state, page: route.page, hasPageSegment: route.hasPageSegment };
}

export async function generateMetadata(props: PageProps): Promise<Metadata> {
  const route = await parseRoute(props);
  return route ? getSuppliersMetadata(route) : {};
}

export default async function SuppliersListingPage(props: PageProps) {
  const route = await parseRoute(props);
  if (!route) notFound();
  if (route.hasPageSegment && route.page === 1) {
    permanentRedirect(supplierListPath(route.category, 1, { state: route.state }));
  }

  return <SuppliersView category={route.category} state={route.state} page={route.page} />;
}
