import type HardcoverBook from '@/domain/HardcoverBook';
import { calculateStats, getTopAuthors } from './calculateStats';

const year = new Date().getFullYear();
const book = (data: Record<string, unknown>) =>
  data as unknown as HardcoverBook;

describe('calculateStats details', () => {
  const books = [
    book({
      id: '1',
      title: 'Long',
      pageCount: 900,
      author: { name: 'A' },
      series: [{ name: 'S1' }],
      userData: {
        status: 'READ',
        rating: 4,
        startDate: `${year}-03-01`,
        endDate: `${year}-03-11`,
        review: 'Great',
      },
    }),
    book({
      id: '2',
      title: 'Short',
      pageCount: 100,
      author: { name: 'A' },
      series: [],
      userData: {
        status: 'READ',
        rating: 5,
        startDate: `${year - 1}-05-10`,
        endDate: `${year - 1}-05-01`,
        review: '   ',
      },
    }),
    book({
      id: '3',
      title: 'Older',
      editions: [{ id: 1, pages: 50 }],
      userData: { status: 'READ', endDate: `${year - 5}-01-01` },
    }),
    book({ id: '4', title: 'Wish', userData: { status: 'WANT_TO_READ' } }),
    book({ id: '5', title: 'Nothing', userData: {} }),
    book({ id: '6', title: 'No data' }),
  ];

  it('counts years, months, reading days, reviews, series and the longest book', () => {
    const stats = calculateStats(books);
    expect(stats).toMatchObject({
      totalBooks: 5,
      totalPages: 1050,
      wantToReadPages: 0,
      authors: { A: 2 },
      bookStatus: { READ: 3, WANT_TO_READ: 1 },
      booksReadThisYear: 1,
      booksReadLastYear: 1,
      avgReadingDays: 10,
      reviewedBooks: 1,
      seriesTracked: 1,
      longestBook: { title: 'Long', pages: 900 },
      readingCompletionRate: 60,
    });
    expect(stats.monthlyBooksRead[2]).toBe(1);
    expect(stats.ratings).toEqual({
      distribution: { '4': 1, '5': 1 },
      averageRating: 4.5,
      totalRatedBooks: 2,
    });
  });

  it('keeps the completion rate at 0 without reading data', () => {
    expect(calculateStats([book({ id: '1' })]).readingCompletionRate).toBe(0);
  });

  it('limits the top authors to 10 by default', () => {
    const authors = Object.fromEntries(
      Array.from({ length: 12 }, (_, i) => [`A${i}`, i])
    );
    expect(getTopAuthors(authors)).toHaveLength(10);
  });
});
