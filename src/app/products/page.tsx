import React from 'react';
import CatalogView, { getCatalogMetadata } from './CatalogView';

export function generateMetadata() {
  return getCatalogMetadata({});
}

export default function ProductsPage() {
  return <CatalogView />;
}
