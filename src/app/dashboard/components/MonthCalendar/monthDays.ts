import { EBookStatus } from '@gycoding/nebula';
import { isSameDay, parseISO, startOfDay } from 'date-fns';

export interface CalendarBook {
  id: string;
  title: string;
  status?: string;
  startDate?: string;
  endDate?: string;
}

export interface MonthDay {
  date: Date;
  isToday: boolean;
}

/** A book's line inside one week, in columns 0 (Monday) to 6. */
export interface WeekBar {
  id: string;
  title: string;
  reading: boolean;
  startCol: number;
  endCol: number;
  /** False when the line comes from the week before or goes on to the next. */
  startsHere: boolean;
  endsHere: boolean;
  /** The title goes on one line per book only, the middle one. */
  showTitle: boolean;
}

export interface MonthWeek {
  days: (MonthDay | null)[];
  bars: WeekBar[];
  /** Lines left out so a busy week stays small. */
  hidden: number;
}

export const MAX_LINES_PER_WEEK = 3;

interface Span {
  id: string;
  title: string;
  reading: boolean;
  start: Date;
  end: Date;
}

/** Date-only strings are read as local days, so no line shifts a cell. */
function toDay(value?: string): Date | null {
  if (!value) return null;
  const date = parseISO(value);
  return Number.isNaN(date.getTime()) ? null : startOfDay(date);
}

/** Same books as the profile calendar: READ and READING, DNF left out. */
function readingSpans(books: CalendarBook[], today: Date): Span[] {
  return books
    .flatMap((book) => {
      const reading = book.status === EBookStatus.READING;
      if (!reading && book.status !== EBookStatus.READ) return [];
      const start = toDay(book.startDate);
      const end = reading ? today : toDay(book.endDate);
      if (!start || !end || end < start) return [];
      return [{ id: book.id, title: book.title, reading, start, end }];
    })
    .sort((a, b) => a.start.getTime() - b.start.getTime());
}

function weekBars(days: (MonthDay | null)[], spans: Span[]): WeekBar[] {
  const real = days.filter((d): d is MonthDay => d !== null);
  const [firstDay] = real;
  const [lastDay] = real.slice(-1);
  const first = firstDay.date;
  const last = lastDay.date;
  const firstCol = days.indexOf(firstDay);
  const lastCol = days.indexOf(lastDay);
  const colOf = (date: Date) =>
    days.findIndex((d) => d !== null && isSameDay(d.date, date));

  return spans
    .filter(({ start, end }) => start <= last && end >= first)
    .map(({ id, title, reading, start, end }) => {
      const startsHere = start >= first;
      const endsHere = end <= last;
      return {
        id,
        title,
        reading,
        startCol: startsHere ? colOf(start) : firstCol,
        endCol: endsHere ? colOf(end) : lastCol,
        startsHere,
        endsHere,
        showTitle: false,
      };
    });
}

export function buildMonthWeeks(
  books: CalendarBook[],
  now: Date = new Date()
): MonthWeek[] {
  const today = startOfDay(now);
  const year = today.getFullYear();
  const month = today.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const spans = readingSpans(books, today);

  const cells: (MonthDay | null)[] = [
    ...Array.from({ length: offset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => {
      const date = new Date(year, month, index + 1);
      return { date, isToday: isSameDay(date, today) };
    }),
  ];
  while (cells.length % 7) cells.push(null);

  const weeks = Array.from({ length: cells.length / 7 }, (_, week) => {
    const days = cells.slice(week * 7, week * 7 + 7);
    const bars = weekBars(days, spans);
    return {
      days,
      bars: bars.slice(0, MAX_LINES_PER_WEEK),
      hidden: Math.max(0, bars.length - MAX_LINES_PER_WEEK),
    };
  });
  markMiddleTitles(weeks);
  return weeks;
}

/** A book cut across weeks is still one book: name it once, in the middle. */
function markMiddleTitles(weeks: MonthWeek[]): void {
  const linesByBook = new Map<string, WeekBar[]>();
  for (const { bars } of weeks) {
    for (const bar of bars) {
      linesByBook.set(bar.id, [...(linesByBook.get(bar.id) ?? []), bar]);
    }
  }
  for (const lines of linesByBook.values()) {
    lines[Math.floor((lines.length - 1) / 2)].showTitle = true;
  }
}
