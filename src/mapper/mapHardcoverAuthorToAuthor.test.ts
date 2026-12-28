import { mapRawAuthorToAuthor } from './mapHardcoverAuthorToAuthor';

const contribution = (
  id: number | undefined,
  series: unknown,
  extra: Record<string, unknown> = {}
) => ({
  book: {
    id,
    title: `Book ${id}`,
    image: { url: `https://img.test/${id}.jpg` },
    release_year: 2000,
    book_series: series,
    ...extra,
  },
});

describe('mapRawAuthorToAuthor', () => {
  it('maps the author fields', () => {
    const author = mapRawAuthorToAuthor({
      id: 1,
      name: 'Sanderson',
      bio: 'Bio',
      image: { url: 'https://img.test/a.jpg' },
      born_year: 1975,
      born_date: '1975-12-19',
      books_count: 40,
    });
    expect(author).toEqual({
      id: 1,
      name: 'Sanderson',
      bio: 'Bio',
      image: { url: 'https://img.test/a.jpg' },
      bornYear: 1975,
      bornDate: '1975-12-19',
      booksCount: 40,
      books: [],
    });
  });

  it('applies the defaults', () => {
    expect(mapRawAuthorToAuthor({ id: 2 })).toEqual({
      id: 2,
      name: 'Unknown Author',
      bio: '',
      image: null,
      bornYear: null,
      bornDate: null,
      booksCount: 0,
      books: [],
    });
  });

  describe('books', () => {
    it.each([
      ['nested series object', [{ series: { name: 'Mistborn' } }], 'Mistborn'],
      ['series name on the item', [{ name: 'Stormlight' }], 'Stormlight'],
      ['string item', ['Cosmere'], 'Cosmere'],
      ['plain string', 'Standalone', 'Standalone'],
    ])('reads the series from a %s', (_label, series, expected) => {
      const { books } = mapRawAuthorToAuthor({
        contributions: [contribution(1, series)],
      });
      expect(books).toHaveLength(1);
      expect(books[0]).toMatchObject({ id: 1, series: expected });
    });

    it.each([
      ['no series', undefined],
      ['an empty series list', []],
      ['a numeric series item', [42]],
      ['an object without a name', [{}]],
      ['a numeric series', 42],
    ])('skips books with %s', (_label, series) => {
      expect(
        mapRawAuthorToAuthor({ contributions: [contribution(1, series)] }).books
      ).toEqual([]);
    });

    it('skips contributions without book, id or cover', () => {
      const { books } = mapRawAuthorToAuthor({
        contributions: [
          {},
          contribution(undefined, ['S']),
          contribution(3, ['S'], { image: undefined }),
        ],
      });
      expect(books).toEqual([]);
    });

    it('defaults the optional book fields', () => {
      const { books } = mapRawAuthorToAuthor({
        contributions: [
          contribution(1, ['S'], {
            title: undefined,
            release_year: undefined,
          }),
        ],
      });
      expect(books[0]).toMatchObject({
        title: '',
        description: '',
        releaseYear: null,
      });
    });

    it('sorts by series, then newest first, treating no year as oldest', () => {
      const { books } = mapRawAuthorToAuthor({
        contributions: [
          contribution(1, ['B'], { release_year: 2001 }),
          contribution(2, ['A'], { release_year: 1999 }),
          contribution(3, ['B'], { release_year: 2010 }),
          contribution(4, ['B'], { release_year: undefined }),
        ],
      });
      expect(books.map((b) => b.id)).toEqual([2, 3, 1, 4]);
    });
  });
});

describe('mapRawAuthorToAuthor fallbacks', () => {
  it('reads the series name from every shape', () => {
    const author = mapRawAuthorToAuthor({
      id: 1,
      contributions: [
        contribution(1, [{ series: { name: 'A' } }]),
        contribution(2, [{ name: 'B' }]),
        contribution(3, [{}]),
        contribution(4, [null]),
        contribution(5, [42]),
      ],
    });
    expect(author.books.map((b) => b.series)).toEqual(['A', 'B']);
  });

  it('fills missing book fields and sorts undated books last', () => {
    const author = mapRawAuthorToAuthor({
      id: 1,
      contributions: [
        contribution(1, ['S'], { title: undefined, release_year: undefined }),
        contribution(2, ['S'], { description: 'd', release_year: 1999 }),
        contribution(3, ['S'], { release_year: undefined }),
      ],
    });
    expect(author.books.map((b) => b.id)).toEqual([2, 1, 3]);
    expect(author.books[1]).toMatchObject({
      title: '',
      description: '',
      releaseYear: null,
    });
    expect(author.books[0].description).toBe('d');
  });
});
