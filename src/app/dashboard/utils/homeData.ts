import { ActivityType, getActivityType } from '@/domain/activity.model';
import HardcoverBook from '@/domain/HardcoverBook';
import { getBookDisplayData } from '@/hooks/useBookDisplay';
import { EBookStatus } from '@gycoding/nebula';

export interface FinishedBook {
  id: string;
  title: string;
  coverUrl: string;
  color: string;
  rating: number;
  end: Date;
}

const finished = (books: HardcoverBook[]): FinishedBook[] =>
  books.flatMap((book) => {
    const d = getBookDisplayData(book);
    const end = book?.userData?.endDate
      ? new Date(book.userData.endDate)
      : null;
    if (
      !d ||
      d.status !== EBookStatus.READ ||
      !end ||
      Number.isNaN(end.getTime())
    )
      return [];
    return [
      {
        id: book.id,
        title: d.title,
        coverUrl: d.coverUrl,
        color: book.cover?.color ?? '#2A2233',
        rating: d.rating,
        end,
      },
    ];
  });

/** Books finished in a month, keyed by day of the month (the last one of each day wins). */
export function finishedByDay(
  books: HardcoverBook[],
  year: number,
  month: number
): Record<number, FinishedBook> {
  const out: Record<number, FinishedBook> = {};
  for (const b of finished(books)) {
    if (b.end.getFullYear() === year && b.end.getMonth() === month)
      out[b.end.getDate()] = b;
  }
  return out;
}

export function recentlyFinished(
  books: HardcoverBook[],
  count = 3
): FinishedBook[] {
  return finished(books)
    .sort((a, b) => b.end.getTime() - a.end.getTime())
    .slice(0, count);
}

export function finishedInYear(books: HardcoverBook[], year: number): number {
  return finished(books).filter((b) => b.end.getFullYear() === year).length;
}

/** How far ahead (+) or behind (-) of an even pace through the year, in books. */
export function goalPace(done: number, goal: number, now: Date): number {
  const start = new Date(now.getFullYear(), 0, 1).getTime();
  const end = new Date(now.getFullYear() + 1, 0, 1).getTime();
  const expected = goal * ((now.getTime() - start) / (end - start));
  return Math.round(done - expected);
}

export type FeedFilter = 'all' | 'done' | 'review' | 'start';

const KINDS: Record<Exclude<FeedFilter, 'all'>, ActivityType[]> = {
  done: [ActivityType.FINISHED],
  review: [ActivityType.REVIEWED, ActivityType.RATED],
  start: [ActivityType.STARTED, ActivityType.PROGRESS],
};

export function matchesFeedFilter(
  message: string,
  filter: FeedFilter
): boolean {
  return filter === 'all' || KINDS[filter].includes(getActivityType(message));
}

/** Splits a sentence so the reader's name and the book title can be styled. */
export function splitActivityText(
  text: string,
  username: string | null,
  title: string | null
): { who: string; before: string; title: string; after: string } {
  let rest = text;
  let who = '';
  if (username && rest.startsWith(username)) {
    who = username;
    rest = rest.slice(username.length);
  }
  const quoted = title ? `"${title}"` : '';
  const at = quoted ? rest.indexOf(quoted) : -1;
  if (at < 0) return { who, before: rest, title: '', after: '' };
  return {
    who,
    before: rest.slice(0, at),
    title: title as string,
    after: rest.slice(at + quoted.length),
  };
}

export function activityTitle(message: string): string | null {
  return /"([^"]+)"/.exec(message)?.[1] ?? null;
}

export function greetingKey(hour: number): 'morning' | 'afternoon' | 'evening' {
  if (hour >= 6 && hour < 14) return 'morning';
  if (hour >= 14 && hour < 21) return 'afternoon';
  return 'evening';
}
