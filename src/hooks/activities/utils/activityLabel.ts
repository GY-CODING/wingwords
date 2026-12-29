import { ActivityType } from '@/domain/activity.model';

const LABEL_KEYS: Record<ActivityType, string> = {
  [ActivityType.STARTED]: 'dashboard.activity.started',
  [ActivityType.FINISHED]: 'dashboard.activity.finished',
  [ActivityType.RATED]: 'dashboard.activity.rated',
  [ActivityType.PROGRESS]: 'dashboard.activity.progress',
  [ActivityType.WANT_TO_READ]: 'dashboard.activity.wantToRead',
  [ActivityType.REVIEWED]: 'dashboard.activity.reviewed',
  [ActivityType.OTHER]: 'dashboard.activity.other',
};

/** Phones have no room for the long "started" and "progress" labels. */
const SHORT_KEYS: Partial<Record<ActivityType, string>> = {
  [ActivityType.STARTED]: 'dashboard.activity.startedShort',
  [ActivityType.PROGRESS]: 'dashboard.activity.progressShort',
};

export function activityLabel(
  t: (key: string) => string,
  type: ActivityType,
  short = false
): string {
  return t((short && SHORT_KEYS[type]) || LABEL_KEYS[type]);
}
