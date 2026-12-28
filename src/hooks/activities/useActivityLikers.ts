import { Profile } from '@gycoding/nebula';
import { useMemo } from 'react';
import useSWR from 'swr';
import { Friend } from '@/domain/friend.model';
import { useFriends } from '@/hooks/useFriends';
import { API_ROUTES } from '@/lib/apiRoutes';
import { fetchJson } from '@/lib/http/fetchJson';
import { toFriend } from '@/mapper/profile.mapper';

/** `user` is null when the profile can't be read (e.g. a deleted account). */
export interface ActivityLiker {
  id: string;
  user: Friend | null;
}

const fetchUsers = (ids: string[]): Promise<(Friend | null)[]> =>
  Promise.all(
    ids.map((id) =>
      fetchJson<Profile>(API_ROUTES.profile(id))
        .then(toFriend)
        .catch(() => null)
    )
  );

/**
 * Who liked an activity. The back only stores their ids: most are friends,
 * already in cache, and only the rest are requested.
 */
export function useActivityLikers(ids: string[]): {
  likers: ActivityLiker[];
  isLoading: boolean;
} {
  const { data: friends, isLoading: isLoadingFriends } = useFriends();

  const missing = useMemo(() => {
    const known = new Set<string>(friends?.map((friend) => friend.id));
    return ids.filter((id) => !known.has(id));
  }, [friends, ids]);

  const { data: others, isLoading: isLoadingOthers } = useSWR(
    !isLoadingFriends && missing.length > 0
      ? ['activity-likers', ...missing]
      : null,
    () => fetchUsers(missing),
    { revalidateOnFocus: false, shouldRetryOnError: false }
  );

  const likers = useMemo(() => {
    const users = new Map<string, Friend>();
    [...(friends ?? []), ...(others ?? [])].forEach((user) => {
      if (user) users.set(user.id, user);
    });
    return ids.map((id) => ({ id, user: users.get(id) ?? null }));
  }, [friends, others, ids]);

  return { likers, isLoading: isLoadingFriends || isLoadingOthers };
}
