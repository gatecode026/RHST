import React from 'react';
import BlogListRoute, { getBlogListMetadata } from '../../BlogListRoute';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ segments: string[] }>;
}

export async function generateMetadata({ params }: PageProps) {
  return getBlogListMetadata(['page', ...(await params).segments]);
}

export default async function Page({ params }: PageProps) {
  return <BlogListRoute segments={['page', ...(await params).segments]} />;
}
