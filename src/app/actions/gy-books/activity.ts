'use server';

import { Activity } from '@gycoding/nebula';
import {
  activityRepository,
  ActivityReaction,
} from '@/server/gy-books/activity.repository';

export async function createActivity(message: string): Promise<Activity> {
  return activityRepository.create(message);
}

export async function toggleActivityLike(
  reaction: ActivityReaction
): Promise<Activity> {
  return activityRepository.react(reaction);
}
