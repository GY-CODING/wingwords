import useSWR, { useSWRConfig } from 'swr';
import { useState } from 'react';
import {
  BookList,
  CreateBookListPayload,
  EListVisibility,
  UpdateBookListMetaPayload,
} from '@/domain/list.model';
import {
  createList,
  updateList,
  deleteList,
  moveList,
} from '@/app/actions/gy-books/lists';
import { API_ROUTES } from '@/lib/apiRoutes';
import { useCacheSync } from '@/hooks/cache/useCacheSync';
import { fetchJson } from '@/lib/http/fetchJson';
import {
  buildUpdateListPayload,
  mapApiLists,
  reorderLists,
} from '@/mapper/list.mapper';
import { ApiBookList } from '@/domain/list.model';
import { logger } from '@/utils/logger';

const fetchLists = async (url: string): Promise<BookList[]> =>
  mapApiLists(await fetchJson<ApiBookList[]>(url));

interface UseListsReturn {
  lists: BookList[];
  isLoading: boolean;
  error: Error | null;
  isCreating: boolean;
  isDeleting: boolean;
  createList: (payload: CreateBookListPayload) => Promise<BookList | null>;
  updateList: (
    list: BookList,
    changes: UpdateBookListMetaPayload
  ) => Promise<BookList | null>;
  setVisibility: (list: BookList, visibility: EListVisibility) => Promise<void>;
  /** Moves one list to `toIndex` (0 = first). */
  reorderLists: (listId: string, toIndex: number) => Promise<void>;
  deleteList: (id: string) => Promise<void>;
}

const replaceList =
  (updated: BookList) =>
  (current: BookList[] | undefined): BookList[] | undefined =>
    current?.map((l) => (l.id === updated.id ? updated : l));

export function useLists(): UseListsReturn {
  const { data, isLoading, error } = useSWR<BookList[]>(
    API_ROUTES.lists,
    fetchLists,
    {
      revalidateOnFocus: false,
      shouldRetryOnError: false,
      dedupingInterval: 30_000,
    }
  );

  const { mutate } = useSWRConfig();
  const cacheSync = useCacheSync();
  const [isCreating, setIsCreating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleCreateList = async (
    payload: CreateBookListPayload
  ): Promise<BookList | null> => {
    setIsCreating(true);
    try {
      const created = await createList(payload);
      await cacheSync.listsChanged();
      return created;
    } catch {
      return null;
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdateList = async (
    list: BookList,
    changes: UpdateBookListMetaPayload
  ): Promise<BookList | null> => {
    try {
      const updated = await updateList(buildUpdateListPayload(list, changes));
      await mutate(API_ROUTES.lists, replaceList(updated), {
        revalidate: false,
      });
      await cacheSync.listsChanged();
      await mutate(API_ROUTES.list(list.id), updated, { revalidate: false });
      return updated;
    } catch {
      await cacheSync.listsChanged();
      return null;
    }
  };

  const handleSetVisibility = async (
    list: BookList,
    visibility: EListVisibility
  ): Promise<void> => {
    await mutate(API_ROUTES.lists, replaceList({ ...list, visibility }), {
      revalidate: false,
    });
    await handleUpdateList(list, { visibility });
  };

  // One drag = one call: the back moves the list, reindexes the rest and
  // returns them all, which replace the optimistic order.
  const handleReorderLists = async (
    listId: string,
    toIndex: number
  ): Promise<void> => {
    const current = data ?? [];
    const fromIndex = current.findIndex((l) => l.id === listId);
    if (fromIndex < 0 || fromIndex === toIndex) return;

    const orderedIds = current.map((l) => l.id as string);
    orderedIds.splice(toIndex, 0, ...orderedIds.splice(fromIndex, 1));
    await mutate(API_ROUTES.lists, reorderLists(current, orderedIds), {
      revalidate: false,
    });
    try {
      const saved = await moveList(listId, toIndex);
      await mutate(API_ROUTES.lists, saved, { revalidate: false });
    } catch (error) {
      logger.error(
        'List order could not be saved',
        { additionalData: { listId, fromIndex, toIndex } },
        error
      );
      await cacheSync.listsChanged();
    }
  };

  const handleDeleteList = async (id: string): Promise<void> => {
    setIsDeleting(true);
    await mutate(
      API_ROUTES.lists,
      (current: BookList[] | undefined) => current?.filter((l) => l.id !== id),
      { revalidate: false }
    );
    try {
      await deleteList(id);
    } catch {
      // Revalidating below restores the list the optimistic update removed.
    } finally {
      await cacheSync.listsChanged();
      setIsDeleting(false);
    }
  };

  return {
    lists: data ?? [],
    isLoading,
    error: error ?? null,
    isCreating,
    isDeleting,
    createList: handleCreateList,
    updateList: handleUpdateList,
    setVisibility: handleSetVisibility,
    reorderLists: handleReorderLists,
    deleteList: handleDeleteList,
  };
}
