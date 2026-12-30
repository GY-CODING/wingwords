import { useMemo } from 'react';
import useSWR from 'swr';
import {
  ActivityLook,
  MAX_ACTIVITY_LOOKS,
  ReadBook,
  readBookKey,
} from '@/domain/activityLook.model';
import { API_ROUTES } from '@/lib/apiRoutes';

const EMPTY: Record<string, ActivityLook> = {};

async function fetchLooks(
  reads: ReadBook[]
): Promise<Record<string, ActivityLook>> {
  const response = await fetch(API_ROUTES.activityLooks, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ reads }),
  });
  if (!response.ok) throw new Error(`Looks failed: ${response.status}`);
  return response.json();
}

/** Title and cover of the book of each activity, by `readBookKey`. */
export function useActivityLooks(
  activities: { profileId: string; bookId?: string }[]
): Record<string, ActivityLook> {
  const reads = useMemo(() => {
    const byKey = new Map<string, ReadBook>();
    for (const { profileId, bookId } of activities) {
      if (!bookId) continue;
      const read = { profileId, bookId };
      byKey.set(readBookKey(read), read);
    }
    return byKey;
  }, [activities]);

  const { data } = useSWR(
    reads.size > 0 ? [API_ROUTES.activityLooks, ...reads.keys()] : null,
    async () => {
      const all = [...reads.values()];
      const batches: ReadBook[][] = [];
      for (let i = 0; i < all.length; i += MAX_ACTIVITY_LOOKS)
        batches.push(all.slice(i, i + MAX_ACTIVITY_LOOKS));
      return Object.assign(
        {},
        ...(await Promise.all(batches.map(fetchLooks)))
      ) as Record<string, ActivityLook>;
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
