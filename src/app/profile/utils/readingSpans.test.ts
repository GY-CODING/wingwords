import { readingBook } from '@/test-utils/readingBook';
import { readingSpans, spanTotals } from './readingSpans';

const now = new Date(2026, 5, 20, 12);
const at = (m: number, d: number) => new Date(2026, m - 1, d, 9).toISOString();

describe('readingSpans', () => {
  const spans = readingSpans(
    [
      readingBook('late', {
        status: 'READ',
        startDate: at(3, 1),
        endDate: at(3, 11),
        rating: 4,
      }),
      readingBook('now', { status: 'READING', startDate: at(6, 10) }),
      readingBook('sameDay', {
        status: 'READ',
        startDate: at(2, 1),
        endDate: at(2, 1),
      }),
      readingBook('noEnd', { status: 'READ', startDate: at(1, 5) }),
      readingBook(
        'noPages',
        { status: 'READ', startDate: at(1, 6), endDate: at(1, 8) },
        { pageCount: 0 }
      ),
      readingBook('bad', { status: 'READ', startDate: 'nope' }),
      readingBook('want', { status: 'WANT_TO_READ', startDate: at(1, 1) }),
      readingBook('bare'),
    ],
    now
  );
  const byId = Object.fromEntries(spans.map((s) => [s.id, s]));

  it('keeps opened books with a start date, oldest first', () => {
    expect(spans.map((s) => s.id)).toEqual([
      'noEnd',
      'noPages',
      'sameDay',
      'late',
      'now',
    ]);
  });

  it('counts days and pages a day', () => {
    expect(byId.late).toMatchObject({ days: 10, pagesPerDay: 30, rating: 4 });
    expect(byId.sameDay).toMatchObject({ days: 1, pagesPerDay: 300 });
    expect(byId.now).toMatchObject({ days: 10, reading: true });
    expect(byId.noEnd).toMatchObject({ endUnknown: true, pagesPerDay: 0 });
  });

  it('adds them up', () => {
    expect(spanTotals(spans)).toEqual({
      finished: 4,
      reading: 1,
      pages: 1200,
      pagesPerDay: 120,
    });
    expect(spanTotals([]).pagesPerDay).toBe(0);
  });
});
