import { readingBook } from '@/test-utils/readingBook';
import { finishedIn, finishedOn, monthWeeks } from './calendarMonth';
import { readingSpans } from './readingSpans';

const june = new Date(2026, 5, 1);
const read = (id: string, from: number, to: number) =>
  readingBook(id, {
    status: 'READ',
    startDate: new Date(2026, 5, from).toISOString(),
    endDate: new Date(2026, 5, to).toISOString(),
  });
const spans = readingSpans(
  [read('a', 3, 16), read('b', 4, 5), read('c', 6, 7)],
  new Date(2026, 5, 20)
);

describe('calendarMonth', () => {
  it('cuts a book by weeks', () => {
    const weeks = monthWeeks(spans, june);
    expect(weeks).toHaveLength(5);
    expect(weeks[0].days[0]).toMatchObject({ inMonth: true });
    expect(weeks[4].days[6].inMonth).toBe(false);
    const a = weeks.flatMap((w) => w.segments).filter((s) => s.span.id === 'a');
    expect(a.map((s) => [s.from, s.to, s.starts, s.ends])).toEqual([
      [2, 6, true, false],
      [0, 6, false, false],
      [0, 1, false, true],
    ]);
  });

  it('reuses a lane once it is free', () => {
    const [week] = monthWeeks(spans, june);
    expect(week.segments.map((s) => s.lane)).toEqual([0, 1, 1]);
    expect(week.lanes).toBe(2);
  });

  it('finds what was finished on a day and in a month', () => {
    expect(finishedOn(spans, new Date(2026, 5, 5)).map((s) => s.id)).toEqual([
      'b',
    ]);
    expect(finishedIn(spans, june)).toHaveLength(3);
    expect(finishedIn(spans, new Date(2026, 6, 1))).toHaveLength(0);
  });
});
