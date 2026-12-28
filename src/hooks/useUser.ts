import { Profile } from '@gycoding/nebula';
import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import useSWR from 'swr';
import { User } from '@/domain/user.model';
import { API_ROUTES } from '@/lib/apiRoutes';
import { fetchJson, HttpError } from '@/lib/http/fetchJson';
import { toSessionUser } from '@/mapper/profile.mapper';
import { setProfile } from '@/store/userSlice';

const UNAUTHORIZED = 401;

/** Session user, or `null` when nobody is logged in. */
export async function fetchSessionUser(url: string): Promise<User | null> {
  try {
    return toSessionUser(await fetchJson<Profile>(url));
  } catch (error) {
    if (error instanceof HttpError && error.status === UNAUTHORIZED)
      return null;
    throw error;
  }
}

interface UseUserReturn {
  data: User | null;
  isLoading: boolean;
  error: Error | null;
}

export function useUser(): UseUserReturn {
  const dispatch = useDispatch();
  const { data, isLoading, error } = useSWR(API_ROUTES.me, fetchSessionUser, {
    revalidateOnFocus: false,
    shouldRetryOnError: false,
    dedupingInterval: 30_000,
    revalidateOnReconnect: false,
    revalidateIfStale: false,
    keepPreviousData: true,
  });

  useEffect(() => {
    if (data) dispatch(setProfile(data));
  }, [data, dispatch]);

  return { data: data ?? null, isLoading, error: error ?? null };
}
