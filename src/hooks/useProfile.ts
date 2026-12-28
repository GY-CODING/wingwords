import { Profile } from '@gycoding/nebula';
import { useMemo } from 'react';
import useSWR, { useSWRConfig } from 'swr';
import { API_ROUTES } from '@/lib/apiRoutes';
import { fetchJson } from '@/lib/http/fetchJson';

const PROFILE_SWR_OPTIONS = {
  revalidateOnFocus: false,
  shouldRetryOnError: false,
  dedupingInterval: 30_000,
  keepPreviousData: true,
} as const;

export interface UseProfileReturn {
  profile: Profile | null;
  isLoading: boolean;
  error: Error | null;
}

/**
 * One request per profile: data, friendship, Hall of Fame, activity and lists.
 * Every hook that shows part of a profile reads this same cache entry.
 */
export function useProfile(profileId?: string | null): UseProfileReturn {
  const { data, isLoading, error } = useSWR<Profile>(
    profileId ? API_ROUTES.profile(profileId) : null,
    fetchJson,
    PROFILE_SWR_OPTIONS
  );
  return { profile: data ?? null, isLoading, error: error ?? null };
}

export interface ProfileCache {
  /** Optimistic local change of a cached profile, without refetching. */
  update: (
    profileId: string,
    change: (profile: Profile) => Profile
  ) => Promise<Profile | undefined>;
  revalidate: (profileId: string) => Promise<unknown>;
}

/** Profile cache operations bound to the SWR cache of the calling tree. */
export function useProfileCache(): ProfileCache {
  const { mutate } = useSWRConfig();
  return useMemo(
    () => ({
      update: (profileId, change) =>
        mutate<Profile>(
          API_ROUTES.profile(profileId),
          (current) => (current ? change(current) : current),
          { revalidate: false }
        ),
      revalidate: (profileId) => mutate(API_ROUTES.profile(profileId)),
    }),
    [mutate]
  );
}
