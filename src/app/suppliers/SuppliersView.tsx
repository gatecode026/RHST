import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import SuppliersClient from './SuppliersClient';
import { getCanonicalUrl } from '@/lib/seo';
import { getInitialSuppliersData } from '@/lib/serverData';
import { getBreadcrumbSchema } from '@/lib/schema';
import { supplierListPath } from '@/lib/urls';
import { getPageSeo } from '@/data/pageSeo';

interface SuppliersProps {
  category?: string;
  state?: string;
  page?: number;
}

export function getSuppliersMetadata({ category = 'All', state = 'All', page = 1 }: SuppliersProps): Metadata {
  const pageSuffix = page > 1 ? ` - Page ${page}` : '';
  const isAll = category === 'All';
  const isUnfiltered = isAll && state === 'All';
  const heading = isUnfiltered
    ? 'Verified Suppliers & Manufacturers Across India'
    : `${isAll ? 'Verified' : category} Suppliers in ${state === 'All' ? 'India' : state}`;

  // The plain first page of /suppliers or /suppliers/<category> uses the SEO sheet's copy, if it has any
  const sheetSeo = page === 1 && state === 'All' ? getPageSeo(supplierListPath(category)) : {};

  return {
    title: `${heading}${pageSuffix} | VALNQIX Directory`,
    description: isUnfiltered
      ? `Connect directly with verified IT hardware distributors, manufacturers, and wholesalers with GST verification and lowest wholesale price quotes.${pageSuffix}`
      : `Connect directly with ${heading}: distributors and wholesalers with GST verification.${pageSuffix}`,
    ...sheetSeo,
    alternates: {
      canonical: getCanonicalUrl(supplierListPath(category, page, { state })),
    },
  };
}

export default async function SuppliersView({ category = 'All', state = 'All', page = 1 }: SuppliersProps) {
  const initialData = await getInitialSuppliersData(24, { category, state, page });

  if (page > 1 && initialData.sellers.length === 0 && initialData.total > 0) {
    notFound();
  }

  const breadcrumbSchema = getBreadcrumbSchema([
    { name: 'Verified Suppliers Directory', url: '/suppliers' },
    ...(category === 'All' ? [] : [{ name: category, url: supplierListPath(category) }]),
    ...(state === 'All' ? [] : [{ name: state, url: supplierListPath(category, 1, { state }) }])
  ]);

  return (
    <>
      {/* BreadcrumbList Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <SuppliersClient
        initialSellers={initialData.sellers}
        initialTotal={initialData.total}
        initialTotalPages={initialData.totalPages}
        initialCategory={category}
        initialPage={page}
        initialState={state}
      />
    </>
  );
}
