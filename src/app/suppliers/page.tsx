import React from 'react';
import SuppliersView, { getSuppliersMetadata } from './SuppliersView';

// Cached page, regenerated in the background at most every 10 minutes (admin edits refresh it immediately).
export const revalidate = 600;

export const metadata = getSuppliersMetadata({});

export default function SuppliersPage() {
  return <SuppliersView />;
}
