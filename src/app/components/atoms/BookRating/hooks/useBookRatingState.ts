import { rateBook } from '@/app/actions/gy-books/books';
import { useCacheSync } from '@/hooks/cache/useCacheSync';
import { formatPercent, formatProgress } from '@/domain/userData.model';
import { useRemoveBook } from '@/hooks/useRemoveBook';
import { useUser } from '@/hooks/useUser';
import { EBookStatus } from '@gycoding/nebula';
import { useEffect, useRef, useState } from 'react';
import { BookRatingProps } from '../types';
import { logger } from '@/utils/logger';

export function useBookRatingState(props: BookRatingProps) {
  const { bookId, apiBook, mutate } = props;
  const { data: user, isLoading: isUserLoading } = useUser();
  const { handleDeleteBook, isLoading: isDeleteLoading } = useRemoveBook();
  const cacheSync = useCacheSync();
  const [tempRating, setTempRating] = useState<number>(0);
  const [tempStatus, setTempStatus] = useState<EBookStatus>(
    EBookStatus.WANT_TO_READ
  );
  const [tempStartDate, setTempStartDate] = useState<string>('');
  const [tempEndDate, setTempEndDate] = useState<string>('');
  const [tempProgress, setTempProgress] = useState<number>(0);
  const [tempReview, setTempReview] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  // State updates land on the next render: a double click got two saves (and
  // every activity twice) through `isSubmitting`. The ref blocks it at once.
  const inFlight = useRef(false);
  const [isProgressPercent, setIsProgressPercent] = useState(true);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (apiBook && apiBook.userData) {
      setTempRating(apiBook.userData.rating || 0);
      setTempStatus(apiBook.userData.status ?? EBookStatus.WANT_TO_READ);
      setTempStartDate(apiBook.userData.startDate || '');
      setTempEndDate(apiBook.userData.endDate || '');
      setTempReview(apiBook.userData.review || '');
      setTempProgress(
        formatProgress(apiBook.userData.progress || 0) as unknown as number
      );
      setIsProgressPercent(
        apiBook.userData.progress !== undefined &&
          apiBook.userData.progress <= 1
      );
    } else {
      setTempRating(0);
      setTempStatus(EBookStatus.RATE);
      setTempStartDate('');
      setTempEndDate('');
      setTempReview('');
    }
    if (apiBook?.userData?.status === EBookStatus.READ) {
      apiBook.userData.progress = 1;
      setIsProgressPercent(true);
    }
  }, [apiBook]);

  const handleApply = async () => {
    if (!user || inFlight.current) return;
    inFlight.current = true;
    setIsSubmitting(true);
    try {
      let progressValue = tempProgress as unknown as number;
      if (isProgressPercent) {
        progressValue = formatPercent(progressValue);
      }
      const updatedApiBook = await rateBook(
        {
          bookId,
          rating: tempRating,
          status: tempStatus,
          startDate: tempStartDate,
          endDate: tempEndDate,
          progress: Number(progressValue),
          review: tempReview,
          editionId: props.selectedEdition?.id?.toString(),
        },
        { username: user.username, previous: apiBook?.userData }
      );

      // Actualización optimista: preservar datos de Hardcover, solo actualizar userData
      if (mutate && updatedApiBook) {
        await mutate(
          (currentData) => {
            if (!currentData) return updatedApiBook;
            // Preservar toda la estructura de HardcoverBook, solo actualizar userData
            return {
              ...currentData,
              userData: updatedApiBook.userData,
              averageRating:
                updatedApiBook.averageRating ?? currentData.averageRating,
            };
          },
          { revalidate: false }
        );
      }

      if (updatedApiBook) {
        await cacheSync.bookSaved({
          ...apiBook,
          id: bookId,
          userData: updatedApiBook.userData,
          averageRating: updatedApiBook.averageRating,
        });
      }

      if (updatedApiBook && updatedApiBook.userData) {
        setTempRating(updatedApiBook.userData.rating || 0);
        setTempStatus(
          updatedApiBook.userData.status ?? EBookStatus.WANT_TO_READ
        );
        setTempStartDate(updatedApiBook.userData.startDate || '');
        setTempEndDate(updatedApiBook.userData.endDate || '');
        setTempReview(updatedApiBook.userData.review || '');
        setTempProgress(
          formatProgress(
            updatedApiBook.userData.progress || 0
          ) as unknown as number
        );
      }

      setAnchorEl(null);
      setDrawerOpen(false);
    } catch (error) {
      logger.error(
        'Book rating could not be saved',
        { additionalData: { bookId } },
        error
      );
    } finally {
      inFlight.current = false;
      setIsSubmitting(false);
    }
  };

  return {
    state: {
      tempRating,
      tempStatus,
      tempStartDate,
      tempEndDate,
      tempProgress,
      tempReview,
      isSubmitting,
      isProgressPercent,
    },
    handlers: {
      setTempRating,
      setTempStatus,
      setTempStartDate,
      setTempEndDate,
      setTempProgress,
      setTempReview,
      setIsProgressPercent,
      handleApply,
    },
    anchorEl,
    setAnchorEl,
    drawerOpen,
    setDrawerOpen,
    user,
    isUserLoading,
    isDeleteLoading,
    handleDeleteBook,
  };
}
