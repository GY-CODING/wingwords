import { rateBook } from '@/app/actions/gy-books/books';
import type HardcoverBook from '@/domain/HardcoverBook';
import { useCacheSync } from '@/hooks/cache/useCacheSync';
import { useUser } from '@/hooks/useUser';
import { logger } from '@/utils/logger';
import { EBookStatus } from '@gycoding/nebula';
import { format } from 'date-fns';
import { useRef, useState } from 'react';

/**
 * What the API stores: a page, or a 0..1 ratio when there are no pages. Page 1
 * would read as "100 %" and the last page is the whole book, so both go as ratios.
 */
export function progressToStore(value: number, pageCount: number): number {
  if (pageCount <= 0) return value / 100;
  return value <= 1 || value >= pageCount ? value / pageCount : value;
}

/** Saves how far you are without leaving the page; the rest of the reading stays. */
export function useSaveProgress(book: HardcoverBook) {
  const { data: user } = useUser();
  const { bookSaved } = useCacheSync();
  const [isSaving, setIsSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  // A double click must not publish the activity twice.
  const inFlight = useRef(false);

  const save = async (change: {
    status: EBookStatus;
    progress: number;
    endDate?: string;
  }): Promise<boolean> => {
    if (!user || inFlight.current) return false;
    inFlight.current = true;
    setIsSaving(true);
    setFailed(false);
    try {
      const { userData } = await rateBook(
        { bookId: book.id, rating: book.userData?.rating ?? 0, ...change },
        { username: user.username, previous: book.userData }
      );
      if (userData) await bookSaved({ id: book.id, userData });
      return true;
    } catch (error) {
      logger.error(
        'Reading progress could not be saved',
        { additionalData: { bookId: book.id } },
        error
      );
      setFailed(true);
      return false;
    } finally {
      inFlight.current = false;
      setIsSaving(false);
    }
  };

  return {
    isSaving,
    failed,
    saveProgress: (value: number, pageCount: number) =>
      save({
        status: EBookStatus.READING,
        progress: progressToStore(value, pageCount),
      }),
    finish: () =>
      save({
        status: EBookStatus.READ,
        progress: 1,
        endDate: book.userData?.endDate || format(new Date(), 'yyyy-MM-dd'),
      }),
  };
}
