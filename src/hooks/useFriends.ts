import { Profile } from '@gycoding/nebula';
import { useState } from 'react';
import useSWR, { useSWRConfig } from 'swr';
import { removeFriend } from '@/app/actions/gy-books/friends';
import { useCacheSync } from '@/hooks/cache/useCacheSync';
import { Friend } from '@/domain/friend.model';
import { API_ROUTES } from '@/lib/apiRoutes';
import { fetchJson } from '@/lib/http/fetchJson';
import { toFriend } from '@/mapper/profile.mapper';

const fetchFriends = async (url: string): Promise<Friend[]> =>
  (await fetchJson<Profile[]>(url)).map(toFriend);

interface UseFriendsResult {
  data: Friend[] | undefined;
  isLoading: boolean;
  error: Error | null;
  count: number;
  isLoadingDelete: boolean;
  errorDelete: Error | null;
  isSuccessDelete: boolean;
  handleDeleteFriend: (
    userId: string,
    mutate?: (
      data?: Friend[] | null,
      options?: { revalidate?: boolean }
    ) => Promise<Friend[] | null | undefined>
  ) => Promise<void>;
  setIsSuccessDelete: (isSuccess: boolean) => void;
  setErrorDelete: (error: Error | null) => void;
  setIsLoadingDelete: (isLoading: boolean) => void;
}

export function useFriends(): UseFriendsResult {
  const { data, isLoading, error } = useSWR(API_ROUTES.friends, fetchFriends, {
    shouldRetryOnError: false,
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    dedupingInterval: 60000,
    keepPreviousData: true,
  });
  const { mutate } = useSWRConfig();
  const cacheSync = useCacheSync();

  const [isLoadingDelete, setIsLoadingDelete] = useState(false);
  const [errorDelete, setErrorDelete] = useState<Error | null>(null);
  const [isSuccessDelete, setIsSuccessDelete] = useState(false);

  const handleDeleteFriend = async (
    userId: string,
    mutateFn?: (
      data?: Friend[] | null,
      options?: { revalidate?: boolean }
    ) => Promise<Friend[] | null | undefined>
  ) => {
    setIsLoadingDelete(true);

    // Optimistic: eliminar el amigo de la lista de inmediato
    if (mutateFn) {
      await mutateFn(null, { revalidate: false });
    } else {
      await mutate(
        API_ROUTES.friends,
        (current: Friend[] | undefined) =>
          current?.filter((f) => f.id !== userId),
        { revalidate: false }
      );
    }

    try {
      await removeFriend(userId);
      setIsSuccessDelete(true);
      await cacheSync.friendshipChanged(userId);
      // Sincronizar con el servidor
      if (!mutateFn) {
        await mutate(API_ROUTES.friends);
      }
    } catch (error) {
      setErrorDelete(error as Error);
      // Rollback: revalidar desde el servidor
      await mutate(API_ROUTES.friends);
    } finally {
      setIsLoadingDelete(false);
    }
  };

  const count = data?.length;
  return {
    data,
    isLoading,
    error,
    count: count || 0,
    isLoadingDelete,
    errorDelete,
    isSuccessDelete,
    handleDeleteFriend,
    setIsSuccessDelete,
    setErrorDelete,
    setIsLoadingDelete,
  };
}
