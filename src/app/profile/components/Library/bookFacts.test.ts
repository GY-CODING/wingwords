import type { UserProfileBook } from '@/domain/user.model';
import { bookFacts } from './bookFacts';

const book = (userData?: object, series?: object[]) =>
  ({
    id: '1',
    title: 'Dune',
    author: { id: 1, name: 'Frank Herbert' },
    cover: { url: 'https://img.test/1.png', color: '#123456' },
    pageCount: 600,
    series,
    userData,
  }) as unknown as UserProfileBook;

describe('bookFacts', () => {
  it('tells the progress of a book being read', () => {
    expect(
      bookFacts(
        book({ status: 'READING', progress: 0.616, startDate: '2026-01-02' }, [
          { name: 'Dune' },
        ])
      )
    ).toMatchObject({
      statusLabel: 'book.rating.status.reading',
      reading: true,
      percent: 61,
      series: 'Dune',
      review: null,
      startDate: '2026-01-02',
      endDate: null,
    });
  });

  it('keeps the review and the dates of a finished one', () => {
    expect(
      bookFacts(
        book({ status: 'READ', review: ' Great ', endDate: '2026-02-01' })
      )
    ).toMatchObject({
      reading: false,
      percent: null,
      series: null,
      review: 'Great',
      endDate: '2026-02-01',
    });
  });

  it('survives a book without user data', () => {
    expect(bookFacts(book())).toMatchObject({
      statusLabel: null,
      percent: null,
      review: null,
      startDate: null,
    });
  });
});
