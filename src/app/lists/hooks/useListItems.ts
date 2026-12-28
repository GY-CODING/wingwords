import { useMemo } from 'react';
import { EBookStatus } from '@gycoding/nebula';
import { useGyCodingUser } from '@/contexts/GyCodingUserContext';
import { useHardcoverBatch } from '@/hooks/books/useHardcoverBatch';
import useLibrary from '@/hooks/books/useLibrary';
import HardcoverBook, { BookHelpers } from '@/domain/HardcoverBook';
import { BookList } from '@/domain/list.model';
import { DEFAULT_COVER_IMAGE } from '@/utils/constants/constants';
import { EnrichedItem } from '../components/listDetail.types';

interface Enriched {
  title: string;
  coverUrl: string;
  authorName: string;
  seriesName: string | null;
  status: EBookStatus | null;
}

const toEnriched = (book: HardcoverBook): Enriched => ({
  title: BookHelpers.getDisplayTitle(book),
  coverUrl: BookHelpers.getDisplayCoverUrl(book),
  authorName: book.author?.name ?? '',
  seriesName: book.series?.[0]?.name ?? null,
  status: book.userData?.status ?? null,
});

/**
 * Resolves title, cover, author and reading status of every book in a list.
 * The viewer's library is used first (already cached, includes their status);
 * Hardcover is only queried for the books missing from it.
 */
export function useListItems(list: BookList | null) {
  const { user } = useGyCodingUser();
  const { data: userMergedBooks } = useLibrary(user?.id as string | undefined);

  // Build a lookup map from the user's library (has userData: status, editionId, etc.)
  const userBooksMap = useMemo(() => {
    const map = new Map<string, HardcoverBook>();
    userMergedBooks?.forEach((book) => map.set(String(book.id), book));
    return map;
  }, [userMergedBooks]);

  const libraryBookIds = useMemo(
    () => new Set(userBooksMap.keys()),
    [userBooksMap]
  );

  // Hardcover enrichment — only fetch books NOT already in the user's library
  const bookIds = useMemo(
    () => list?.books.map((b) => b.id) ?? [],
    [list?.books]
  );
  const missingFromLibrary = useMemo(
    () => bookIds.filter((id) => !libraryBookIds.has(String(id))),
    [bookIds, libraryBookIds]
  );
  const { data: hardcoverBooks } = useHardcoverBatch(
    missingFromLibrary.length > 0 ? missingFromLibrary : null
  );

  const enrichMap = useMemo(() => {
    const map = new Map<string, Enriched>();
    // Library books first: they are cached and carry the viewer's status.
    userBooksMap.forEach((book, id) => map.set(id, toEnriched(book)));
    hardcoverBooks?.forEach((book: HardcoverBook) => {
      const id = String(book.id);
      if (!map.has(id)) map.set(id, toEnriched(book));
    });
    return map;
  }, [hardcoverBooks, userBooksMap]);

  const itemMap = useMemo(() => {
    const map = new Map<string, EnrichedItem>();
    list?.books.forEach((b) => {
      const id = String(b.id);
      const enriched = enrichMap.get(id);
      map.set(id, {
        ...b,
        id,
        title: enriched?.title ?? b.title ?? '',
        coverUrl: enriched?.coverUrl ?? b.coverUrl ?? DEFAULT_COVER_IMAGE,
        authorName: enriched?.authorName ?? '',
        seriesName: enriched?.seriesName ?? null,
        status: enriched?.status ?? null,
        isEnriching: !enriched,
      });
    });
    return map;
  }, [list?.books, enrichMap]);

  const { readCount, readPercent } = useMemo(() => {
    if (!userMergedBooks || !list || list.books.length === 0)
      return { readCount: 0, readPercent: 0 };
    const listIds = new Set(list.books.map((b) => b.id));
    const inList = userMergedBooks.filter((b) => listIds.has(String(b.id)));
    const read = inList.filter(
      (b) =>
        b.userData?.status === EBookStatus.READ ||
        b.userData?.status === EBookStatus.RATE
    ).length;
    return {
      readCount: read,
      readPercent: Math.round((read / list.books.length) * 100),
    };
  }, [userMergedBooks, list]);

  return { itemMap, libraryBookIds, readCount, readPercent };
}
