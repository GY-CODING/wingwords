import { EBookStatus } from '@gycoding/nebula';
import { buildMonthWeeks, CalendarBook } from './monthDays';

const NOW = new Date(2026, 11, 21, 18, 30);

const book = (data: Partial<CalendarBook>): CalendarBook => ({
  id: data.title ?? 'book',
  title: 'Book',
  ...data,
});

describe('buildMonthWeeks', () => {
  it('lays the month out in weeks starting on Monday', () => {
    // 2026-12-01 is a Tuesday; the 31st a Thursday.
    const weeks = buildMonthWeeks([], NOW);
    expect(weeks).toHaveLength(5);
    expect(weeks[0].days[0]).toBeNull();
    expect(weeks[0].days[1]?.date.getDate()).toBe(1);
    expect(weeks[3].days[0]?.isToday).toBe(true);
  });

  it('draws a read book as a line from its start to its end column', () => {
    const weeks = buildMonthWeeks(
      [
        book({
          status: EBookStatus.READ,
          startDate: '2026-12-03',
          endDate: '2026-12-05',
        }),
      ],
      NOW
    );
    expect(weeks[0].bars).toEqual([
      expect.objectContaining({
        startCol: 3,
        endCol: 5,
        startsHere: true,
        endsHere: true,
        reading: false,
      }),
    ]);
    expect(weeks[1].bars).toHaveLength(0);
  });

  it('carries a book in progress across weeks until today and leaves DNF out', () => {
    const weeks = buildMonthWeeks(
      [
        book({ status: EBookStatus.READING, startDate: '2026-11-20' }),
        book({
          title: 'dnf',
          status: EBookStatus.NOT_FINISHED,
          startDate: '2026-12-01',
          endDate: '2026-12-28',
        }),
      ],
      NOW
    );
    expect(weeks[0].bars[0]).toMatchObject({ startCol: 1, startsHere: false });
    expect(weeks[3].bars[0]).toMatchObject({ endCol: 0, endsHere: true });
    expect(weeks[4].bars).toHaveLength(0);
    const titled = weeks.flatMap((w) => w.bars).filter((b) => b.showTitle);
    expect(titled).toHaveLength(1);
    // Weeks 0-3 hold the line: the title goes on the second (middle) one.
    expect(weeks[1].bars[0].showTitle).toBe(true);
    expect(weeks.every((w) => w.bars.length <= 1)).toBe(true);
  });

  it('keeps a busy week to three lines and counts the rest', () => {
    const many = Array.from({ length: 5 }, (_, i) =>
      book({
        title: `b${i}`,
        status: EBookStatus.READ,
        startDate: '2026-12-08',
        endDate: '2026-12-09',
      })
    );
    const week = buildMonthWeeks(many, NOW)[1];
    expect(week.bars).toHaveLength(3);
    expect(week.hidden).toBe(2);
  });
});

describe('buildMonthWeeks with incomplete dates', () => {
  it('skips books without a valid span', () => {
    const weeks = buildMonthWeeks(
      [
        {
          id: 'a',
          title: 'No start',
          status: EBookStatus.READ,
          endDate: '2026-12-05',
        },
        {
          id: 'b',
          title: 'Bad date',
          status: EBookStatus.READ,
          startDate: 'nope',
          endDate: '2026-12-05',
        },
        {
          id: 'c',
          title: 'Backwards',
          status: EBookStatus.READ,
          startDate: '2026-12-09',
          endDate: '2026-12-02',
        },
      ],
      NOW
    );
    expect(weeks.flatMap((w) => w.bars)).toEqual([]);
  });

  it('defaults to the current month', () => {
    const weeks = buildMonthWeeks([]);
    const days = weeks.flatMap((w) => w.days).filter(Boolean);
    expect(days.some((d) => d?.isToday)).toBe(true);
  });
});
