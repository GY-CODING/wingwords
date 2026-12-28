import { Activity as ApiActivity } from '@gycoding/nebula';
import { useCallback, useMemo } from 'react';
import useSWRInfinite from 'swr/infinite';
import { useGyCodingUser } from '@/contexts/GyCodingUserContext';
import { Activity } from '@/domain/activity.model';
import { API_ROUTES, DEFAULT_FEED_PAGE_SIZE } from '@/lib/apiRoutes';
import { fetchJson } from '@/lib/http/fetchJson';
import { Page } from '@/lib/http/page';
import { useFriends } from '@/hooks/useFriends';
import {
  cleanActivityMessage,
  extractBookId,
  formatRelativeDate,
  sortActivitiesByDate,
} from './utils/activityHelpers';

export interface FriendActivity extends Activity {
  activityId: string;
  /** Author of the activity. */
  profileId: string;
  /** Same as `profileId`; kept for the profile links of the feed. */
  userId: string;
  username: string | null;
  userPicture: string | null;
  /** Profile IDs that liked the activity. */
  likes: string[];
}

export interface UseFriendsActivityFeedResult {
  activities: FriendActivity[];
  bookIds: string[];
  isLoading: boolean;
  error: Error | null;
  loadMore?: () => void;
  hasNext?: boolean;
  isLoadingMore?: boolean;
}

interface Author {
  username: string;
  picture: string;
}

const FEED_SWR_OPTIONS = {
  revalidateOnFocus: false,
  revalidateOnReconnect: false,
  shouldRetryOnError: false,
  dedupingInterval: 60_000,
  keepPreviousData: true,
  revalidateFirstPage: false,
} as const;

const toFriendActivity = (
  activity: ApiActivity,
  author: Author | undefined
): FriendActivity => {
  const bookId = extractBookId(activity.message);
  return {
    activityId: activity.id,
    profileId: activity.profileId,
    userId: activity.profileId,
    username: author?.username ?? null,
    userPicture: author?.picture ?? null,
    ...(bookId && { bookId }),
    message: cleanActivityMessage(activity.message),
    date: new Date(activity.date),
    formattedDate: formatRelativeDate(activity.date),
    likes: activity.likes ?? [],
  };
};

/**
 * Friends' activity, paginated. Authors are resolved from the friends list
 * (already cached) instead of one profile request per author.
 */
export function useFriendsActivityFeed(): UseFriendsActivityFeedResult {
  const { user } = useGyCodingUser();
  const { data: friends } = useFriends();

  const {
    data: pages,
    error,
    size,
    setSize,
    isValidating,
  } = useSWRInfinite<Page<ApiActivity>>(
    (pageIndex) => API_ROUTES.activityFeed(pageIndex, DEFAULT_FEED_PAGE_SIZE),
    fetchJson,
    FEED_SWR_OPTIONS
  );

  const authors = useMemo(() => {
    const byProfileId = new Map<string, Author>();
    friends?.forEach(({ id, username, picture }) =>
      byProfileId.set(id, { username, picture })
    );
    if (user) byProfileId.set(user.id, user);
    return byProfileId;
  }, [friends, user]);

  const activities = useMemo(
    () =>
      (pages ?? [])
        .flatMap((page) => page.items)
        .map((activity) =>
          toFriendActivity(activity, authors.get(activity.profileId))
        )
        .sort(sortActivitiesByDate),
    [pages, authors]
  );

  const bookIds = useMemo(
    () =>
      [...new Set(activities.map((a) => a.bookId).filter(Boolean))] as string[],
    [activities]
  );

  const hasNext = pages?.at(-1)?.hasNext ?? false;
  const loadMore = useCallback(() => {
    if (hasNext) setSize((current) => current + 1);
  }, [hasNext, setSize]);

  return {
    activities,
    bookIds,
    isLoading: !pages && !error,
    error: error ?? null,
    loadMore,
    hasNext,
    isLoadingMore: isValidating && size > 1,
  };
}
