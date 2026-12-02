'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';

/**
 * Reports the current query string. Wrap in <Suspense fallback={null}> so that reading it
 * does not stop the rest of the page from being rendered on the server.
 */
export default function QuerySync({ onChange }: { onChange: (query: string) => void }) {
  const query = useSearchParams().toString();

  useEffect(() => {
    onChange(query);
  }, [query, onChange]);

  return null;
}
