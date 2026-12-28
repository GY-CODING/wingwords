import { calculateStats } from './mapStats';

const book = (booksByPk: unknown) => ({ data: { books_by_pk: booksByPk } });

const run = (bookData: unknown) => {
  const authors: Record<string, number> = {};
  const stats = { totalPages: 0, totalBooks: 0 };
  calculateStats(bookData, authors, stats);
  return { authors, stats };
};

describe('calculateStats', () => {
  it('counts the book, its pages and its first author', () => {
    const { authors, stats } = run(
      book({
        pages: 300,
        contributions: [
          { author: { name: 'Sanderson' } },
          { author: { name: 'Second' } },
        ],
      })
    );
    expect(stats).toEqual({ totalPages: 300, totalBooks: 1 });
    expect(authors).toEqual({ Sanderson: 1 });
  });

  it('reads pages and contributions from dto_combined as a fallback', () => {
    const { authors, stats } = run(
      book({
        dto_combined: {
          page_count: 120,
          contributions: [{ author: { name: 'Tolkien' } }],
        },
      })
    );
    expect(stats.totalPages).toBe(120);
    expect(authors).toEqual({ Tolkien: 1 });
  });

  it('accumulates over several books', () => {
    const authors: Record<string, number> = {};
    const stats = { totalPages: 0, totalBooks: 0 };
    const data = book({
      pages: 10,
      contributions: [{ author: { name: 'Same' } }],
    });
    calculateStats(data, authors, stats);
    calculateStats(data, authors, stats);
    expect(stats).toEqual({ totalPages: 20, totalBooks: 2 });
    expect(authors).toEqual({ Same: 2 });
  });

  it.each([
    ['missing book', undefined],
    ['no contributions', { pages: 5 }],
    ['an author without name', { contributions: [{ author: {} }] }],
    ['a contribution without author', { contributions: [{}] }],
  ])('counts the book but no author with %s', (_label, booksByPk) => {
    const { authors, stats } = run(book(booksByPk));
    expect(stats.totalBooks).toBe(1);
    expect(authors).toEqual({});
  });
});
