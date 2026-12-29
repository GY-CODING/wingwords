import {
  EFriendRequestCommand,
  FriendRequest,
  Profile,
} from '@gycoding/nebula';
import type { UUID } from 'node:crypto';
import { useMemo, useState } from 'react';
import useSWR from 'swr';
import { answerFriendRequest } from '@/app/actions/gy-books/friends';
import { useCacheSync } from '@/hooks/cache/useCacheSync';
import { FriendRequestWithUser, User } from '@/domain/friend.model';
import { API_ROUTES } from '@/lib/apiRoutes';
import { fetchJson } from '@/lib/http/fetchJson';
import { toCommunityUser } from '@/mapper/profile.mapper';

interface UseFriendRequestsReturn {
  data: FriendRequest[] | undefined;
  isLoading: boolean;
  error: Error | null;
  profilesID: UUID[] | undefined;
  users: User[] | undefined;
  isLoadingUsers: boolean;
  friendRequestsWithUsers: FriendRequestWithUser[] | undefined;
  count: number;
  handleManageRequest: (
    requestId: string,
    command: EFriendRequestCommand
  ) => Promise<void>;
  isLoadingManageRequest: (requestId: string) => boolean;
  errorManageRequest: boolean;
  setErrorManageRequest: (error: boolean) => void;
  isSuccessManageRequest: boolean;
  setIsSuccessManageRequest: (isSuccess: boolean) => void;
}

const REQUESTS_REFRESH_MS = 30_000;

/** Senders are fetched in parallel; each one is its own cacheable route. */
const fetchSenders = (senderIds: string[]): Promise<User[]> =>
  Promise.all(
    senderIds.map(async (id) =>
      toCommunityUser(await fetchJson<Profile>(API_ROUTES.profile(id)))
    )
  );

/**
 * Friend requests received by the session user.
 * `profileId` only gates the request; the back resolves the user from the token.
 */
export function useFriendRequests(profileId: UUID): UseFriendRequestsReturn {
  const [pendingRequestIds, setPendingRequestIds] = useState<Set<string>>(
    new Set()
  );
  const [errorManageRequest, setErrorManageRequest] = useState(false);
  const [isSuccessManageRequest, setIsSuccessManageRequest] = useState(false);
  const cacheSync = useCacheSync();

  const {
    data,
    isLoading,
    error,
    mutate: mutateRequests,
  } = useSWR<FriendRequest[]>(
    profileId ? API_ROUTES.friendRequests : null,
    fetchJson,
    {
      refreshInterval: REQUESTS_REFRESH_MS,
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
      dedupingInterval: REQUESTS_REFRESH_MS,
    }
  );

  const senderIds = useMemo(() => data?.map((request) => request.from), [data]);
  const { data: users, isLoading: isLoadingUsers } = useSWR(
    senderIds?.length ? ['friend-request-senders', ...senderIds] : null,
    ([, ...ids]: string[]) => fetchSenders(ids),
    {
      revalidateOnFocus: false,
      shouldRetryOnError: false,
      dedupingInterval: 60_000,
    }
  );

  const friendRequestsWithUsers = useMemo<
    FriendRequestWithUser[] | undefined
  >(() => {
    if (!data || data.length !== users?.length) return undefined;
    return data.map((request, index) => ({ ...request, user: users[index] }));
  }, [data, users]);

  const setPending = (requestId: string, isPending: boolean) =>
    setPendingRequestIds((current) => {
      const next = new Set(current);
      if (isPending) next.add(requestId);
      else next.delete(requestId);
      return next;
    });

  const handleManageRequest = async (
    requestId: string,
    command: EFriendRequestCommand
  ) => {
    const senderId = data?.find((request) => request.id === requestId)?.from;
    setPending(requestId, true);
    setErrorManageRequest(false);
    setIsSuccessManageRequest(false);
    await mutateRequests(
      (current) => current?.filter((request) => request.id !== requestId),
      { revalidate: false }
    );
    try {
      await answerFriendRequest(requestId, command);
      setIsSuccessManageRequest(true);
      if (command === EFriendRequestCommand.ACCEPT) {
        await cacheSync.friendshipChanged(senderId);
      }
    } catch {
      setErrorManageRequest(true);
    } finally {
      await mutateRequests();
      setPending(requestId, false);
    }
  };

  return {
    data,
    isLoading,
    error: error ?? null,
    profilesID: senderIds as UUID[] | undefined,
    users,
    isLoadingUsers,
    friendRequestsWithUsers,
    count: data?.length ?? 0,
    handleManageRequest,
    isLoadingManageRequest: (requestId) => pendingRequestIds.has(requestId),
    errorManageRequest,
    setErrorManageRequest,
    isSuccessManageRequest,
    setIsSuccessManageRequest,
  };
}
