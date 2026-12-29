'use client';

import { useState, useCallback, useRef } from 'react';
import type { GoodreadsShelf } from '@/utils/goodreadsParser';
import type HardcoverBook from '@/domain/HardcoverBook';
import type { ImportBookResult, ImportStatus } from './useGoodreadsImport';

/** State and row actions shared by the Goodreads and Hardcover CSV imports. */
export function useImportResults() {
  const [status, setStatus] = useState<ImportStatus>('idle');
  const [results, setResults] = useState<ImportBookResult[]>([]);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [shelfFilter, setShelfFilter] = useState<GoodreadsShelf | 'all'>(
    'read'
  );

  // Lets reset() stop a running import between batches.
  const abortRef = useRef(false);

  const reset = useCallback(() => {
    abortRef.current = true;
    setStatus('idle');
    setResults([]);
    setProgress({ current: 0, total: 0 });
    setErrorMessage(null);
  }, []);

  const setSelectedCandidate = useCallback(
    (goodreadsId: string, candidate: HardcoverBook | null) => {
      setResults((prev) =>
        prev.map((r) =>
          r.source.goodreadsId === goodreadsId
            ? { ...r, selectedCandidate: candidate, skipped: false }
            : r
        )
      );
    },
    []
  );

  const toggleSkipped = useCallback((goodreadsId: string) => {
    setResults((prev) =>
      prev.map((r) =>
        r.source.goodreadsId === goodreadsId ? { ...r, skipped: !r.skipped } : r
      )
    );
  }, []);

  return {
    status,
    setStatus,
    results,
    setResults,
    progress,
    setProgress,
    errorMessage,
    setErrorMessage,
    shelfFilter,
    setShelfFilter,
    abortRef,
    reset,
    setSelectedCandidate,
    toggleSkipped,
  };
}
