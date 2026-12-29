import React, { useCallback, useMemo, useState } from 'react';

interface LikeableActivity {
  activityId: string;
  profileId: string;
  likes?: string[];
}

/** Likes of a feed activity, updated at once and reconciled with the back's answer. */
export function useActivityLikes(
  activity: LikeableActivity,
  currentUserId: string | undefined,
  onLikeToggle: (
    activityId: string,
    profileId: string
  ) => Promise<string[] | null>
) {
  const [likes, setLikes] = useState<string[]>(activity.likes ?? []);
  const [isLiking, setIsLiking] = useState(false);

  const isLiked = useMemo(
    () => (currentUserId ? likes.includes(currentUserId) : false),
    [likes, currentUserId]
  );

  const handleLike = useCallback(
    async (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!currentUserId || !activity.activityId || isLiking) return;

      setIsLiking(true);
      const previousLikes = [...likes];
      setLikes((prev) =>
        isLiked
          ? prev.filter((id) => id !== currentUserId)
          : [...prev, currentUserId]
      );

      const result = await onLikeToggle(
        activity.activityId,
        activity.profileId
      );
      setLikes(result ?? previousLikes);
      setIsLiking(false);
    },
    [
      currentUserId,
      activity.activityId,
      activity.profileId,
      isLiking,
      likes,
      isLiked,
      onLikeToggle,
    ]
  );

  return { likes, isLiked, isLiking, handleLike };
}
