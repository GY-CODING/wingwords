import { useMemo } from 'react';
import { useStore } from 'react-redux';
import { useSWRConfig } from 'swr';
import { useGyCodingUser } from '@/contexts/GyCodingUserContext';
import type HardcoverBook from '@/domain/HardcoverBook';
import { isMergedBooksKeyOf } from '@/hooks/books/useMergedBooksIncremental';
import { API_ROUTES } from '@/lib/apiRoutes';
import type { RootState } from '@/store';
import { useAppDispatch } from '@/store/hooks';
import {
  invalidateLibrary,
  removeLibraryBook,
  upsertLibraryBook,
} from '@/store/librarySlice';

/** Plain feed pages and the `useSWRInfinite` entry (`$inf$…`) of the feed. */
const isActivityFeedKey = (key: unknown) =>
  typeof key === 'string' && key.includes('/api/activity?');

/** Changed fields of a book; a new book needs its Hardcover data (`title`) to be shown. */
export type SavedBook = Partial<HardcoverBook> & Pick<HardcoverBook, 'id'>;

const isCompleteBook = (book: SavedBook): book is HardcoverBook =>
  typeof book.title === 'string' && book.title.length > 0;

const hasId = (id: string | number) => (b: { id: string | number }) =>
  String(b.id) === String(id);

const isOtherBook = (id: string) => (b: { id: string | number }) =>
  String(b.id) !== id;

/** The library keeps one edition per book: a popular one has hundreds. */
const withChosenEdition = (book: SavedBook): SavedBook =>
  book.editions
    ? {
        ...book,
        editions: book.editions.filter(hasId(book.userData?.editionId ?? '')),
      }
    : book;

const mergeBook = (current: HardcoverBook, book: SavedBook) => ({
  ...current,
  ...book,
});

/** The library with `book` merged where it is, or `merged` first when it is new. */
const withBook = (
  books: HardcoverBook[],
  book: SavedBook,
  merged: HardcoverBook
) =>
  books.some(hasId(book.id))
    ? books.map((b) => (hasId(book.id)(b) ? mergeBook(b, book) : b))
    : [merged, ...books];

export interface CacheSync {
  /** A book of the session user was added or changed (rating, status, edition…). */
  bookSaved: (book: SavedBook) => Promise<void>;
  bookRemoved: (bookId: string) => Promise<void>;
  /** Many books changed at once (imports): reload the whole library. */
  libraryReplaced: () => Promise<void>;
  /** Friends, requests, feed and the other profile's `isFriend`. */
  friendshipChanged: (profileId?: string) => Promise<void>;
  /** Session user data shown in several places (biography…). */
  ownProfileChanged: () => Promise<void>;
  listsChanged: () => Promise<void>;
}

/**
 * Keeps every view in sync after a mutation, without reloading the page.
 * Books are patched in place (instant, no refetch of the whole library);
 * the rest is revalidated by its real route key.
 */
export function useCacheSync(): CacheSync {
  const { mutate } = useSWRConfig();
  const dispatch = useAppDispatch();
  const store = useStore<RootState>();
  const { user } = useGyCodingUser();
  const ownId = user?.id;

  return useMemo<CacheSync>(() => {
    const revalidateOwnProfile = async () => {
      if (ownId) await mutate(API_ROUTES.profile(ownId));
    };

    /** Keeps the SWR copy of the library equal to Redux, so it never resurfaces stale. */
    const patchCachedLibrary = async (
      userId: string,
      change: (books: HardcoverBook[]) => HardcoverBook[]
    ) => {
      await mutate<HardcoverBook[]>(
        isMergedBooksKeyOf(userId),
        (books) => (books ? change(books) : books),
        { revalidate: false }
      );
    };

    const libraryReplaced = async () => {
      if (!ownId) return;
      dispatch(invalidateLibrary());
      await Promise.all([
        mutate(isMergedBooksKeyOf(ownId)),
        revalidateOwnProfile(),
      ]);
    };

    return {
      async bookSaved(saved) {
        if (!ownId) return;
        const book = withChosenEdition(saved);
        const { library } = store.getState();
        const current = library.books.find(hasId(book.id));
        let merged: HardcoverBook;
        if (current) merged = mergeBook(current, book);
        else if (isCompleteBook(book)) merged = book;
        else return libraryReplaced();

        dispatch(upsertLibraryBook({ userId: ownId, book: merged }));
        await Promise.all([
          patchCachedLibrary(ownId, (books) => withBook(books, book, merged)),
          // Rating creates activity, which is part of the profile.
          revalidateOwnProfile(),
        ]);
      },

      async bookRemoved(bookId) {
        if (!ownId) return;
        dispatch(removeLibraryBook({ userId: ownId, bookId }));
        await Promise.all([
          patchCachedLibrary(ownId, (books) =>
            books.filter(isOtherBook(bookId))
          ),
          revalidateOwnProfile(),
        ]);
      },

      libraryReplaced,

      async friendshipChanged(profileId) {
        await Promise.all([
          mutate(API_ROUTES.friends),
          mutate(API_ROUTES.friendRequests),
          mutate(isActivityFeedKey),
          profileId ? mutate(API_ROUTES.profile(profileId)) : undefined,
        ]);
      },

      async ownProfileChanged() {
        await Promise.all([mutate(API_ROUTES.me), revalidateOwnProfile()]);
      },

      async listsChanged() {
        await Promise.all([mutate(API_ROUTES.lists), revalidateOwnProfile()]);
      },
    };
  }, [mutate, dispatch, store, ownId]);
}
