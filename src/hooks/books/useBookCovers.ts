import { useMemo } from 'react';
import useSWR from 'swr';

const EMPTY: Record<string, string> = {};

/** Cover URL of each book, from the light `covers` mode of `/api/hardcover`. */
export function useBookCovers(ids: string[]): Record<string, string> {
  const key = useMemo(
    () =>
      ids.length
        ? `hardcover-covers|${[...ids].sort((a, b) => a.localeCompare(b)).join(',')}`
        : null,
    [ids]
  );
  const { data } = useSWR<Record<string, string>>(
    key,
    async (k: string) => {
      const res = await fetch('/api/hardcover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: k.split('|')[1].split(','), covers: true }),
      });
      if (!res.ok) throw new Error(`Covers failed: ${res.status}`);
      return res.json();
    },
    {
      keepPreviousData: true,
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      shouldRetryOnError: false,
    }
  );
  return data ?? EMPTY;
}
