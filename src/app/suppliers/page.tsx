import React from 'react';
import SuppliersView, { getSuppliersMetadata } from './SuppliersView';

export const metadata = getSuppliersMetadata({});

export default function SuppliersPage() {
  return <SuppliersView />;
}
