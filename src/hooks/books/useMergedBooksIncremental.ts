import { useState } from 'react';
import useSWR from 'swr';
import type HardcoverBook from '../../domain/HardcoverBook';
import { API_ROUTES, DEFAULT_LIBRARY_PAGE_SIZE } from '@/lib/apiRoutes';

export type ProfileUserData = {
  editionId?: string;
  status?: string;
  rating?: number;
  review?: string;
  progress?: number;
  startedAt?: string;
  finishedAt?: string;
  [key: string]: unknown;
};

export type ProfileBookSummary = {
  id: string;
  averageRating?: number;
  userData?: ProfileUserData;
};

type Result = {
  data: HardcoverBook[];
  isLoading: boolean;
  error: Error | null;
  isDone: boolean;
};

const MAX_PAGES = 50; // guarda frente a bucles infinitos
const HARDCOVER_CHUNK_SIZE = 150; // límite seguro por petición a Hardcover

async function fetchSummaryPage(
  profileId: string,
  page: number,
  pageSize: number
): Promise<ProfileBookSummary[]> {
  const res = await fetch(API_ROUTES.profileBooks(profileId, page, pageSize));
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${await res.text()}`);
  const data = (await res.json()) as ProfileBookSummary[];
  return Array.isArray(data) ? data : [];
}

async function fetchHardcoverChunk(
  summaries: ProfileBookSummary[]
): Promise<HardcoverBook[]> {
  const editions = Object.fromEntries(
    summaries.flatMap(({ id, userData }) =>
      userData?.editionId ? [[id, userData.editionId]] : []
    )
  );
  const res = await fetch('/api/hardcover', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ids: summaries.map((s) => s.id), editions }),
  });
  if (!res.ok) throw new Error(`Hardcover HTTP ${res.status}`);
  return (await res.json()) as HardcoverBook[];
}

/**
 * The reader's saved data plus what Hardcover knows of each book. Pages go one
 * by one: nearly every library fits in the first, and asking ahead would load
 * the back with empty pages.
 */
async function fetchAllMergedBooks(
  profileId: string,
  pageSize: number
): Promise<HardcoverBook[]> {
  const allSummaries: ProfileBookSummary[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const summaries = await fetchSummaryPage(profileId, page, pageSize);
    allSummaries.push(...summaries.filter((s) => s.id));
    if (summaries.length < pageSize) break;
  }

  const chunks: ProfileBookSummary[][] = [];
  for (let i = 0; i < allSummaries.length; i += HARDCOVER_CHUNK_SIZE) {
    chunks.push(allSummaries.slice(i, i + HARDCOVER_CHUNK_SIZE));
  }

  const hardcoverBooks = (
    await Promise.all(chunks.map(fetchHardcoverChunk))
  ).flat();

  const summaryById = new Map(allSummaries.map((s) => [s.id, s.userData]));
  return hardcoverBooks.map((hb) => ({
    ...hb,
    userData: summaryById.get(hb.id) ?? hb.userData,
  }));
}

const MERGED_BOOKS_KEY_PREFIX = '/api/merged-books/';

/** SWR key of a profile's merged library (GY Books data + Hardcover metadata). */
export const mergedBooksKey = (profileId: string, pageSize: number) =>
  [`${MERGED_BOOKS_KEY_PREFIX}${profileId}`, pageSize] as const;

/** Matches every cached page size of a profile's merged library. */
export const isMergedBooksKeyOf = (profileId: string) => (key: unknown) =>
  Array.isArray(key) && key[0] === `${MERGED_BOOKS_KEY_PREFIX}${profileId}`;

export default function useMergedBooksIncremental(
  profileId?: string,
  pageSize = DEFAULT_LIBRARY_PAGE_SIZE
): Result {
  const [isDone, setIsDone] = useState(false);

  const { data, isLoading, error } = useSWR(
    profileId ? mergedBooksKey(profileId, pageSize) : null,
    ([, size]: [string, number]) => fetchAllMergedBooks(profileId!, size),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      dedupingInterval: 60000,
      keepPreviousData: true,
      onSuccess: () => setIsDone(true),
      onError: () => setIsDone(true),
    }
  );

  return {
    data: data || [],
    isLoading,
    error: error || null,
    isDone: isDone || (!isLoading && !!data),
  };
}
