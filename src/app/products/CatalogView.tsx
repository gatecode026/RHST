import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProductsClient from './ProductsClient';
import PageFAQ from '@/components/PageFAQ';
import { PRODUCT_FAQS } from '@/data/faqs';
import { getCanonicalUrl } from '@/lib/seo';
import { getInitialProductsData } from '@/lib/serverData';
import { getBreadcrumbSchema } from '@/lib/schema';
import { productListPath } from '@/lib/urls';
import { getPageSeo } from '@/data/pageSeo';

interface CatalogProps {
  category?: string;
  page?: number;
  brand?: { slug: string; names: string[] };
  supplier?: { slug: string; names: string[] };
}

export async function getCatalogMetadata({ category = 'All', page = 1, brand, supplier, indexable = true }: CatalogProps & { indexable?: boolean }): Promise<Metadata> {
  const pageSuffix = page > 1 ? ` - Page ${page}` : '';
  const isAll = category === 'All';
  const isUnfiltered = isAll && !brand && !supplier;

  const subject = [brand?.names[0], isAll ? null : category].filter(Boolean).join(' ');
  const productsLabel = /products$/i.test(subject) ? subject : `${subject} Products`.trim();
  const heading = isUnfiltered
    ? 'Products Catalog'
    : `${productsLabel}${supplier ? ` from ${supplier.names[0]}` : ''}`;

  // The plain first page of /products or /products/<category> uses the SEO sheet's copy, if it has any
  const sheetSeo = page === 1 && !brand && !supplier ? getPageSeo(productListPath(category)) : {};

  return {
    title: `${heading}${pageSuffix} | VALNQIX E-commerce & IT Solutions`,
    description: isUnfiltered
      ? `Browse thousands of verified IT hardware products, components, computers, networking equipment, and accessories on VALNQIX.${pageSuffix}`
      : `Browse ${heading} on VALNQIX. Compare prices from verified suppliers and send enquiries online.${pageSuffix}`,
    ...sheetSeo,
    alternates: {
      canonical: getCanonicalUrl(productListPath(category, page, { brand: brand?.slug, supplier: supplier?.slug })),
    },
    ...(indexable ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function CatalogView({ category = 'All', page = 1, brand, supplier }: CatalogProps) {
  const initialData = await getInitialProductsData(24, { category, page, brands: brand?.names, sellers: supplier?.names });

  // A page number past the end of the list does not exist
  if (page > 1 && initialData.products.length === 0 && initialData.total > 0) {
    notFound();
  }

  const filters = { brand: brand?.slug, supplier: supplier?.slug };
  const breadcrumbSchema = getBreadcrumbSchema([
    { name: 'Products Catalog', url: '/products' },
    ...(category === 'All' ? [] : [{ name: category, url: productListPath(category) }]),
    ...(brand ? [{ name: brand.names[0], url: productListPath(category, 1, { brand: brand.slug }) }] : []),
    ...(supplier ? [{ name: supplier.names[0], url: productListPath(category, 1, filters) }] : [])
  ]);

  return (
    <>
      {/* BreadcrumbList Structured Data for Category / Catalog */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <ProductsClient
        initialProducts={initialData.products}
        initialTotal={initialData.total}
        initialCategories={initialData.categories}
        initialBrands={initialData.brands}
        initialCategory={category}
        initialPage={page}
        initialBrand={brand?.slug}
        initialSeller={supplier?.slug}
      >
        <PageFAQ
          title="Hardware Procurement & Category FAQs"
          subtitle="Direct answers to corporate hardware sourcing, bulk laptop procurement, and GST billing questions."
          badge="B2B Procurement Support"
          faqs={PRODUCT_FAQS}
        />
      </ProductsClient>
    </>
  );
}
