import { HallOfFame } from '@gycoding/nebula';
import { useState } from 'react';
import {
  addHallOfFameBook,
  removeHallOfFameBook,
} from '@/app/actions/gy-books/profile';
import type HardcoverBook from '@/domain/HardcoverBook';
import useHardcoverBatch from '@/hooks/books/useHardcoverBatch';
import { useProfile, useProfileCache } from './useProfile';

interface MutationState {
  isLoading: boolean;
  isUpdated: boolean;
  isError: boolean;
}

const IDLE: MutationState = {
  isLoading: false,
  isUpdated: false,
  isError: false,
};

interface UseHallOfFameReturn {
  data: HallOfFame | null;
  isLoading: boolean;
  error: Error | null;
  quote: string;
  books?: HardcoverBook[];
  isLoadingAddToHallOfFame: boolean;
  isUpdatedAddToHallOfFame: boolean;
  isErrorAddToHallOfFame: boolean;
  setIsLoadingToAddHallOfFame: (isLoading: boolean) => void;
  setIsUpdatedAddToHallOfFame: (isUpdated: boolean) => void;
  setIsErrorAddToHallOfFame: (isError: boolean) => void;
  handleAddBookToHallOfFame: (bookId: string) => Promise<void>;
  isLoadingDeleteToHallOfFame: boolean;
  isUpdatedDeleteToHallOfFame: boolean;
  isErrorDeleteToHallOfFame: boolean;
  setIsLoadingToDeleteHallOfFame: (isLoading: boolean) => void;
  setIsUpdatedDeleteToHallOfFame: (isUpdated: boolean) => void;
  setIsErrorDeleteToHallOfFame: (isError: boolean) => void;
  handleDeleteBookToHallOfFame: (bookId: string) => Promise<void>;
}

const EMPTY_BOOK_IDS: string[] = [];

/** Hall of Fame of any profile; it comes inside `GET /api/profiles/[id]`. */
export function useHallOfFame(profileId: string): UseHallOfFameReturn {
  const { profile, isLoading, error } = useProfile(profileId);
  const profileCache = useProfileCache();
  const hallOfFame = profile?.hallOfFame ?? null;
  const bookIds = hallOfFame?.books ?? EMPTY_BOOK_IDS;
  const { data: books, isLoading: isLoadingBooks } = useHardcoverBatch(bookIds);

  const [addState, setAddState] = useState<MutationState>(IDLE);
  const [deleteState, setDeleteState] = useState<MutationState>(IDLE);

  const changeBooks = async (
    change: (books: string[]) => string[],
    save: () => Promise<void>,
    setState: (state: MutationState) => void
  ) => {
    setState({ ...IDLE, isLoading: true });
    await profileCache.update(profileId, (current) => ({
      ...current,
      hallOfFame: {
        ...current.hallOfFame,
        books: change(current.hallOfFame.books),
      },
    }));
    try {
      await save();
      setState({ ...IDLE, isUpdated: true });
    } catch {
      setState({ ...IDLE, isError: true });
    } finally {
      await profileCache.revalidate(profileId);
    }
  };

  const handleAddBookToHallOfFame = (bookId: string) =>
    changeBooks(
      (current) => (current.includes(bookId) ? current : [...current, bookId]),
      () => addHallOfFameBook(bookId),
      setAddState
    );

  const handleDeleteBookToHallOfFame = (bookId: string) =>
    changeBooks(
      (current) => current.filter((id) => id !== bookId),
      () => removeHallOfFameBook(bookId),
      setDeleteState
    );

  const setter =
    (
      setState: React.Dispatch<React.SetStateAction<MutationState>>,
      key: keyof MutationState
    ) =>
    (value: boolean) =>
      setState((state) => ({ ...state, [key]: value }));

  return {
    data: hallOfFame,
    isLoading: isLoading || isLoadingBooks,
    error,
    quote: hallOfFame?.quote ?? '',
    books: books ?? [],
    handleAddBookToHallOfFame,
    handleDeleteBookToHallOfFame,
    isLoadingAddToHallOfFame: addState.isLoading,
    isUpdatedAddToHallOfFame: addState.isUpdated,
    isErrorAddToHallOfFame: addState.isError,
    setIsLoadingToAddHallOfFame: setter(setAddState, 'isLoading'),
    setIsUpdatedAddToHallOfFame: setter(setAddState, 'isUpdated'),
    setIsErrorAddToHallOfFame: setter(setAddState, 'isError'),
    isLoadingDeleteToHallOfFame: deleteState.isLoading,
    isUpdatedDeleteToHallOfFame: deleteState.isUpdated,
    isErrorDeleteToHallOfFame: deleteState.isError,
    setIsLoadingToDeleteHallOfFame: setter(setDeleteState, 'isLoading'),
    setIsUpdatedDeleteToHallOfFame: setter(setDeleteState, 'isUpdated'),
    setIsErrorDeleteToHallOfFame: setter(setDeleteState, 'isError'),
  };
}
