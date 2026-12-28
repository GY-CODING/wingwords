import { useMemo } from 'react';
import { User } from '@/domain/friend.model';
import { BookList } from '@/domain/list.model';
import { mapApiLists } from '@/mapper/list.mapper';
import { toCommunityUser } from '@/mapper/profile.mapper';
import { useProfile } from './useProfile';

interface UseAccountsUserReturn {
  data: User | null;
  /** Public lists of the profile owner (the API never sends private ones). */
  lists: BookList[];
  isLoading: boolean;
  error: Error | null;
}

export function useAccountsUser(id: string): UseAccountsUserReturn {
  const { profile, isLoading, error } = useProfile(id);

  const data = useMemo(
    () => (profile ? toCommunityUser(profile) : null),
    [profile]
  );
  const lists = useMemo(() => mapApiLists(profile?.lists), [profile?.lists]);

  return { data, lists, isLoading, error };
}
