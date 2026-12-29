import type { ProfileActivity } from '@/hooks/useActivities';
import { activityMonths } from './activityMonths';

const entry = (activityId: string, date: string) =>
  ({ activityId, date }) as ProfileActivity;

it('groups the activity by month, in order', () => {
  const months = activityMonths([
    entry('a', '2026-03-20T12:00:00Z'),
    entry('b', '2026-03-02T12:00:00Z'),
    entry('c', '2025-03-02T12:00:00Z'),
  ]);
  expect(months.map((m) => m.entries.map((e) => e.activityId))).toEqual([
    ['a', 'b'],
    ['c'],
  ]);
  expect(activityMonths([])).toEqual([]);
});
