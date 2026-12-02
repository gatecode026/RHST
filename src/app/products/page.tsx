import React from 'react';
import CatalogView, { getCatalogMetadata } from './CatalogView';

// Cached page, regenerated in the background at most every 10 minutes (admin edits refresh it immediately).
export const revalidate = 600;

export function generateMetadata() {
  return getCatalogMetadata({});
}

export default function ProductsPage() {
  return <CatalogView />;
}
