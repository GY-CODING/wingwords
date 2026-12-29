import type { ProfileActivity } from '@/hooks/useActivities';

export interface ActivityMonth {
  key: string;
  date: Date;
  entries: ProfileActivity[];
}

/** Activity comes newest first; a month is a run of entries. */
export function activityMonths(activities: ProfileActivity[]): ActivityMonth[] {
  const months: ActivityMonth[] = [];
  for (const entry of activities) {
    const date = new Date(entry.date);
    const key = `${date.getFullYear()}-${date.getMonth()}`;
    if (months[months.length - 1]?.key !== key)
      months.push({ key, date, entries: [] });
    months[months.length - 1].entries.push(entry);
  }
  return months;
}
