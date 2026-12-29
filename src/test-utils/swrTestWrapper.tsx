import React from 'react';
import { SWRConfig } from 'swr';

/** Isolated SWR cache per test, without deduping between renders. */
export function SwrTestWrapper({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
      {children}
    </SWRConfig>
  );
}
