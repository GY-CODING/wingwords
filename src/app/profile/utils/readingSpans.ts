import type { UserProfileBook } from '@/domain/user.model';
import { toSceneBook } from '@/utils/three/sceneBooks';
import { EBookStatus } from '@gycoding/nebula';
import { differenceInCalendarDays, isValid, startOfDay } from 'date-fns';

/** A book on the time axis: from the day it was opened to the day it was closed. */
export interface ReadingSpan {
  id: string;
  title: string;
  author: string;
  coverUrl: string;
  color: string;
  pageCount: number;
  rating: number;
  start: Date;
  end: Date;
  /** Days between both dates; the same day counts as one. */
  days: number;
  pagesPerDay: number;
  reading: boolean;
  /** Read, but nobody wrote down when it was finished. */
  endUnknown: boolean;
}

const day = (value: unknown): Date | null => {
  if (!value) return null;
  const date = new Date(value as string);
  return isValid(date) ? startOfDay(date) : null;
};

export function readingSpans(
  books: UserProfileBook[],
  now: Date
): ReadingSpan[] {
  const spans: ReadingSpan[] = [];
  for (const book of books) {
    const status = book.userData?.status;
    const reading = status === EBookStatus.READING;
    const start = day(book.userData?.startDate);
    if (!start || (!reading && status !== EBookStatus.READ)) continue;
    const closed = reading ? startOfDay(now) : day(book.userData?.endDate);
    const end = closed && closed > start ? closed : start;
    const days = Math.max(differenceInCalendarDays(end, start), 1);
    const { id, title, author, imageUrl, color, pageCount, rating } =
      toSceneBook(book);
    spans.push({
      id,
      title,
      author,
      coverUrl: imageUrl,
      color,
      pageCount,
      rating,
      start,
      end,
      days,
      pagesPerDay:
        closed && pageCount > 0 ? Math.max(Math.floor(pageCount / days), 1) : 0,
      reading,
      endUnknown: !closed,
    });
  }
  return spans.sort((a, b) => a.start.getTime() - b.start.getTime());
}

export function spanTotals(spans: ReadingSpan[]) {
  const paced = spans.filter((s) => s.pagesPerDay > 0);
  return {
    finished: spans.filter((s) => !s.reading).length,
    reading: spans.filter((s) => s.reading).length,
    pages: spans.reduce((n, s) => n + s.pageCount, 0),
    pagesPerDay: paced.length
      ? Math.round(paced.reduce((n, s) => n + s.pagesPerDay, 0) / paced.length)
      : 0,
  };
}
