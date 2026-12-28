import { Book } from '@gycoding/nebula';
import useSWR from 'swr';
import fetchBookById from '@/app/actions/book/fetchBookById';
import type HardcoverBook from '@/domain/HardcoverBook';
import { API_ROUTES } from '@/lib/apiRoutes';
import { fetchJson } from '@/lib/http/fetchJson';

type Result = {
  data: HardcoverBook | null;
  isLoading: boolean;
  error: Error | null;
  mutate: (
    data?: HardcoverBook | null,
    options?: { revalidate?: boolean }
  ) => Promise<HardcoverBook | null | undefined>;
};

/**
 * Hardcover metadata + the viewer's GY Books data (rating, status, progress).
 * Both are requested in parallel and either may fail on its own.
 */
async function fetchMergedBook(bookId: string): Promise<HardcoverBook | null> {
  const [gyBook, hardcoverBook] = await Promise.all([
    fetchJson<Book | null>(API_ROUTES.book(bookId)).catch(() => null),
    fetchBookById(bookId).catch(() => null),
  ]);

  if (!hardcoverBook) return gyBook as unknown as HardcoverBook | null;
  if (!gyBook) return hardcoverBook;
  return {
    ...hardcoverBook,
    averageRating: gyBook.averageRating ?? hardcoverBook.averageRating,
    ...(gyBook.userData && { userData: gyBook.userData }),
  } as HardcoverBook;
}

export function useMergedBook(id?: string): Result {
  const { data, error, isLoading, mutate } = useSWR(
    id || null,
    fetchMergedBook,
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      shouldRetryOnError: false,
      dedupingInterval: 60_000,
    }
  );

  return { data: data ?? null, isLoading, error: error ?? null, mutate };
}

export default useMergedBook;
