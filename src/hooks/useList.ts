import useSWR, { useSWRConfig } from 'swr';
import {
  BookList,
  EListVisibility,
  UpdateBookListMetaPayload,
} from '@/domain/list.model';
import {
  addBookToList,
  removeBookFromList,
  deleteList as deleteListAction,
  updateList as updateListAction,
} from '@/app/actions/gy-books/lists';
import { ApiBookList } from '@/domain/list.model';
import { API_ROUTES } from '@/lib/apiRoutes';
import { useCacheSync } from '@/hooks/cache/useCacheSync';
import { fetchJson } from '@/lib/http/fetchJson';
import { buildUpdateListPayload, mapApiList } from '@/mapper/list.mapper';

const fetchList = async (url: string): Promise<BookList> =>
  mapApiList(await fetchJson<ApiBookList>(url));

export interface UseListReturn {
  list: BookList | null;
  isLoading: boolean;
  error: Error | null;
  addBook: (bookId: string) => Promise<void>;
  reorderBooks: (orderedBookIds: string[]) => Promise<void>;
  updateMeta: (payload: UpdateBookListMetaPayload) => Promise<void>;
  setVisibility: (visibility: EListVisibility) => Promise<void>;
  removeBook: (bookId: string) => Promise<void>;
  deleteList: () => Promise<void>;
}

export function useList(id: string | null): UseListReturn {
  const cacheKey = id ? API_ROUTES.list(id) : null;

  const { data, isLoading, error } = useSWR<BookList>(cacheKey, fetchList, {
    revalidateOnFocus: false,
    shouldRetryOnError: false,
    dedupingInterval: 30_000,
    keepPreviousData: true,
  });

  const { mutate } = useSWRConfig();
  const cacheSync = useCacheSync();

  const refreshAll = async () => {
    await mutate(cacheKey);
    await cacheSync.listsChanged();
  };

  const saveList = async (
    current: BookList,
    optimistic: BookList,
    changes: Parameters<typeof buildUpdateListPayload>[1]
  ) => {
    await mutate(cacheKey, optimistic, { revalidate: false });
    try {
      const updated = await updateListAction(
        buildUpdateListPayload(current, changes)
      );
      await mutate(cacheKey, updated, { revalidate: false });
      await cacheSync.listsChanged();
    } catch {
      await mutate(cacheKey);
    }
  };

  const addBook = async (bookId: string) => {
    if (!id) return;
    await addBookToList(id, bookId);
    await refreshAll();
  };

  const reorderBooks = async (orderedBookIds: string[]) => {
    if (!data) return;
    const books = orderedBookIds.map((bookId, order) => ({ bookId, order }));
    await saveList(
      data,
      {
        ...data,
        books: books.map(({ bookId, order }) => ({ id: bookId, order })),
      },
      { books }
    );
  };

  const updateMeta = async (payload: UpdateBookListMetaPayload) => {
    if (!data) return;
    await saveList(data, { ...data, ...payload }, payload);
  };

  const setVisibility = async (visibility: EListVisibility) => {
    if (!data) return;
    await saveList(data, { ...data, visibility }, { visibility });
  };

  const removeBook = async (bookId: string) => {
    if (!id) return;
    await mutate(
      cacheKey,
      (current: BookList | undefined) =>
        current && {
          ...current,
          books: current.books.filter((b) => b.id !== bookId),
        },
      { revalidate: false }
    );
    try {
      await removeBookFromList(id, bookId);
    } catch {
      // Revalidating below restores the book the optimistic update removed.
    } finally {
      await refreshAll();
    }
  };

  const deleteList = async () => {
    if (!id) return;
    await deleteListAction(id);
    await mutate(cacheKey, undefined, { revalidate: false });
    await cacheSync.listsChanged();
  };

  return {
    list: data ?? null,
    isLoading,
    error: error ?? null,
    addBook,
    reorderBooks,
    updateMeta,
    setVisibility,
    removeBook,
    deleteList,
  };
}
