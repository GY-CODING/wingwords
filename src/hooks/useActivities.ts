import { Activity as ApiActivity } from '@gycoding/nebula';
import type { UUID } from 'node:crypto';
import { useMemo } from 'react';
import { Activity } from '@/domain/activity.model';
import { useProfile } from './useProfile';

/** Activity row of the profile tab. */
export interface ProfileActivity extends Omit<Activity, 'date'> {
  activityId: string;
  bookId: string;
  date: string;
  formattedDate: string;
  likes: string[];
}

interface UseActivitiesReturn {
  data: ProfileActivity[] | undefined;
  isLoading: boolean;
  error: Error | null;
  uniqueBookIds: string[];
}

const BOOK_ID_TAG = /\[([^\]]*)\]/;

/** Splits the back's `[bookId] message` into the id and the message without the tag. */
function splitBookTag(message: string): { bookId: string; text: string } {
  const tag = BOOK_ID_TAG.exec(message);
  if (!tag) return { bookId: '', text: message };
  const before = message.slice(0, tag.index);
  const after = message.slice(tag.index + tag[0].length).trimStart();
  return { bookId: tag[1], text: before + after };
}

const toProfileActivity = (activity: ApiActivity): ProfileActivity => ({
  activityId: activity.id,
  bookId: splitBookTag(activity.message).bookId,
  message: splitBookTag(activity.message).text,
  date: activity.date,
  formattedDate: new Date(activity.date).toLocaleDateString('es-ES', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }),
  likes: activity.likes ?? [],
});

const byNewest = (a: ApiActivity, b: ApiActivity) =>
  new Date(b.date).getTime() - new Date(a.date).getTime();

/** Activity of a profile; it comes inside `GET /api/profiles/[id]`. */
export function useActivities(id?: UUID): UseActivitiesReturn {
  const { profile, isLoading, error } = useProfile(id);
  const activity = profile?.activity;

  const data = useMemo(
    () =>
      activity
        ?.filter((item) => item.date)
        .sort(byNewest)
        .map(toProfileActivity),
    [activity]
  );

  const uniqueBookIds = useMemo(
    () => [...new Set((data ?? []).map((item) => item.bookId).filter(Boolean))],
    [data]
  );

  return { data, isLoading, error, uniqueBookIds };
}
