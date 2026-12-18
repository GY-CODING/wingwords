import { useCallback, useState } from 'react';
import { toggleActivityLike } from '@/app/actions/gy-books/activity';

interface UseActivityLikeResult {
  /** Toggles the like and returns the updated likes, or `null` on error. */
  toggleLike: (
    activityId: string,
    activityAuthorProfileId: string
  ) => Promise<string[] | null>;
  isLoading: boolean;
  error: string | null;
}

/**
 * Likes or unlikes an activity (the back toggles it).
 * `activityAuthorProfileId` is the author of the activity, not the viewer.
 */
export function useActivityLike(): UseActivityLikeResult {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleLike = useCallback(
    async (activityId: string, activityAuthorProfileId: string) => {
      setIsLoading(true);
      setError(null);
      try {
        const activity = await toggleActivityLike({
          id: activityId,
          profileId: activityAuthorProfileId,
        });
        return activity.likes ?? [];
      } catch (err) {
        setError(
          err instanceof Error ? err.message : 'Unknown error toggling like'
        );
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  return { toggleLike, isLoading, error };
}
