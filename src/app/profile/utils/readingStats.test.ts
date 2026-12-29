import { readingBook } from '@/test-utils/readingBook';
import { calculateStats } from '@/utils/stats/calculateStats';
import {
  authorShelves,
  countByStatus,
  finishedYears,
  monthColumns,
  monthStreak,
  paceOf,
  pacePosition,
  pileMetres,
  ratingSteps,
  readerDna,
  readingPile,
} from './readingStats';

const read = (id: string, end?: string, rest = {}) =>
  readingBook(id, { status: 'READ', endDate: end }, rest);
const luis = { author: { id: 2, name: 'Luis' } };
const books = [
  read('a', '2026-03-20T12:00:00Z'),
  read('b', '2026-03-02T12:00:00Z', luis),
  read('c', '2024-05-02T12:00:00Z'),
  read('d'),
  read('e', 'nope', { author: null }),
  read('thin', '2026-04-02T12:00:00Z', { pageCount: 0 }),
  readingBook('now', { status: 'READING' }),
  readingBook('want', { status: 'WANT_TO_READ' }),
  readingBook('bare'),
];

describe('readingStats', () => {
  it('groups finished books by year and month', () => {
    expect(finishedYears(books)).toEqual([2026, 2024]);
    const months = monthColumns(books, 2026);
    expect(months[2].map((b) => b.id)).toEqual(['b', 'a']);
    expect(months[4]).toEqual([]);
  });

  it('finds the longest run of months', () => {
    expect(monthStreak([1, 2, 0, 1, 1, 1, 0])).toBe(3);
    expect(monthStreak([])).toBe(0);
  });

  it('scores six habits and caps them', () => {
    const dna = readerDna(calculateStats(books));
    expect(dna).toHaveLength(6);
    expect(dna.every(({ score }) => score >= 0 && score <= 100)).toBe(true);
    expect(readerDna(calculateStats([]))[0].score).toBe(0);
  });

  it('places the pace on the scale', () => {
    expect([3, 14, 20, 45].map(paceOf)).toEqual([
      'speed',
      'steady',
      'casual',
      'slow',
    ]);
    expect(pacePosition(5)).toBe(0.25);
    expect(pacePosition(60)).toBe(1);
    expect(pacePosition(400)).toBe(1);
  });

  it('piles the opened books, newest on top', () => {
    expect(readingPile(books).map((b) => b.id)).toEqual([
      'now',
      'a',
      'b',
      'c',
      'd',
      'e',
    ]);
    expect(pileMetres(100000, 100)).toBeCloseTo(5.3);
  });

  it('ranks authors by books read', () => {
    const [first, second] = authorShelves(books, 2);
    expect(first).toMatchObject({ name: 'Ana', count: 4 });
    expect(second).toMatchObject({ name: 'Luis', count: 1 });
  });

  it('lists every half star', () => {
    const steps = ratingSteps({ '4.5': 3 });
    expect(steps).toHaveLength(10);
    expect(steps[8]).toEqual({ stars: 4.5, count: 3 });
  });

  it('counts books by status', () => {
    expect(countByStatus(books)).toEqual({
      READ: 6,
      READING: 1,
      WANT_TO_READ: 1,
    });
  });
});
