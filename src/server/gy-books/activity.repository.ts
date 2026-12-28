import 'server-only';
import { Activity, CreateActivityRequest, PageRequest } from '@gycoding/nebula';
import { Page } from '@/lib/http/page';
import { gyBooksClient } from '../http/gyBooksClient';
import { BOOKS_ENDPOINTS } from './endpoints';

/** Identifies the activity to react to and its author. */
export type ActivityReaction = Pick<Activity, 'id' | 'profileId'>;

export const activityRepository = {
  /** Activities of the session user's friends, newest first. */
  listFeed(pageRequest: PageRequest): Promise<Page<Activity>> {
    return gyBooksClient.getPage<Activity>(
      BOOKS_ENDPOINTS.activity,
      pageRequest
    );
  },

  create(message: string): Promise<Activity> {
    const body: CreateActivityRequest = { message };
    return gyBooksClient.post<Activity>(BOOKS_ENDPOINTS.activity, { body });
  },

  /** Toggles the session user's like on the activity. */
  react({ id, profileId }: ActivityReaction): Promise<Activity> {
    return gyBooksClient.patch<Activity>(BOOKS_ENDPOINTS.activity, {
      body: { id, profileId },
    });
  },
};
