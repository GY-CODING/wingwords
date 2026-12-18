import { Profile } from '@gycoding/nebula';
import { useMemo, useState } from 'react';
import useSWR from 'swr';
import { sendFriendRequest } from '@/app/actions/gy-books/friends';
import { Friend, User } from '@/domain/friend.model';
import { useDebounce } from '@/hooks/useDebounce';
import { API_ROUTES } from '@/lib/apiRoutes';
import { fetchJson } from '@/lib/http/fetchJson';
import { toCommunityUser } from '@/mapper/profile.mapper';

const SEARCH_DEBOUNCE_MS = 250;
const EMPTY_USERS: User[] = [];

export function useUserSearch(currentUserId?: string, friends: Friend[] = []) {
  const [search, setSearch] = useState('');
  const [isAddingFriend, setIsAddingFriend] = useState(false);
  const [successMessage, setSuccessMessage] = useState(false);
  const [errorMessage, setErrorMessage] = useState(false);
  /** Requests sent in this session, shown as friends right away. */
  const [requestedIds, setRequestedIds] = useState<Set<string>>(new Set());
  const query = useDebounce(search, SEARCH_DEBOUNCE_MS).trim();

  const { data: results } = useSWR<Profile[]>(
    query ? API_ROUTES.profiles(query) : null,
    fetchJson,
    {
      revalidateOnFocus: false,
      keepPreviousData: true,
      dedupingInterval: 30_000,
    }
  );

  const users = useMemo(() => {
    if (!query || !results) return EMPTY_USERS;
    const friendIds = new Set<string>(friends.map((friend) => friend.id));
    return results
      .filter((profile) => profile.id !== currentUserId)
      .map(toCommunityUser)
      .map((user) => ({
        ...user,
        isFriend:
          user.isFriend || friendIds.has(user.id) || requestedIds.has(user.id),
      }));
  }, [query, results, friends, currentUserId, requestedIds]);

  const handleAddFriend = async (userId: string) => {
    setIsAddingFriend(true);
    try {
      await sendFriendRequest(userId);
      setRequestedIds((current) => new Set(current).add(userId));
      setSuccessMessage(true);
    } catch {
      setErrorMessage(true);
    } finally {
      setIsAddingFriend(false);
    }
  };

  return {
    search,
    setSearch,
    users,
    isAddingFriend,
    successMessage,
    setSuccessMessage,
    errorMessage,
    setErrorMessage,
    handleAddFriend,
  };
}
