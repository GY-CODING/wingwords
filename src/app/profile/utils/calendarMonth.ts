import {
  addDays,
  differenceInCalendarDays,
  endOfMonth,
  endOfWeek,
  isSameDay,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import type { ReadingSpan } from './readingSpans';

export interface CalendarSegment {
  span: ReadingSpan;
  /** Columns of the week it covers, 0 to 6. */
  from: number;
  to: number;
  lane: number;
  starts: boolean;
  ends: boolean;
}

export interface CalendarWeek {
  days: { date: Date; inMonth: boolean }[];
  segments: CalendarSegment[];
  lanes: number;
}

const MONDAY = { weekStartsOn: 1 } as const;

export function monthWeeks(spans: ReadingSpan[], month: Date): CalendarWeek[] {
  const first = startOfWeek(startOfMonth(month), MONDAY);
  const last = endOfWeek(endOfMonth(month), MONDAY);
  const weeks: CalendarWeek[] = [];

  for (let monday = first; monday <= last; monday = addDays(monday, 7)) {
    const sunday = addDays(monday, 6);
    const free: number[] = [];
    const segments = spans
      .filter((s) => s.start <= sunday && s.end >= monday)
      .map((span): CalendarSegment => {
        const from = Math.max(differenceInCalendarDays(span.start, monday), 0);
        const to = Math.min(differenceInCalendarDays(span.end, monday), 6);
        let lane = free.findIndex((f) => f <= from);
        if (lane < 0) lane = free.length;
        free[lane] = to + 1;
        return {
          span,
          from,
          to,
          lane,
          starts: span.start >= monday,
          ends: span.end <= sunday,
        };
      });
    weeks.push({
      days: Array.from({ length: 7 }, (_, i) => {
        const date = addDays(monday, i);
        return { date, inMonth: isSameMonth(date, month) };
      }),
      segments,
      lanes: free.length,
    });
  }

  return weeks;
}

export function finishedOn(spans: ReadingSpan[], date: Date): ReadingSpan[] {
  return spans.filter(
    (s) => !s.reading && !s.endUnknown && isSameDay(s.end, date)
  );
}

export function finishedIn(spans: ReadingSpan[], month: Date): ReadingSpan[] {
  return spans.filter(
    (s) => !s.reading && !s.endUnknown && isSameMonth(s.end, month)
  );
}
