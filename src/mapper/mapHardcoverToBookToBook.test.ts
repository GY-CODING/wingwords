import { DEFAULT_COVER_IMAGE } from '@/utils/constants/constants';
import type { Book as NebulaBook } from '@gycoding/nebula';
import {
  mapHardcoverBookToBook,
  mapHardcoverBooksToList,
} from './mapHardcoverToBookToBook';

const rawEdition = (id: number, pages?: number | null) => ({
  id,
  book_id: 7,
  title: `Edition ${id}`,
  pages,
});

const rawBook = (overrides: Record<string, unknown> = {}) => ({
  id: 7,
  title: 'The Final Empire',
  description: 'Heist in a world of ash',
  image: { url: 'https://img.test/cover.jpg' },
  contributions: [
    {
      author: {
        id: 3,
        name: 'Brandon Sanderson',
        image: { url: 'https://img.test/bs.jpg' },
        biography: 'Writes a lot',
      },
    },
  ],
  ...overrides,
});

describe('mapHardcoverBookToBook', () => {
  it('throws without data', () => {
    expect(() => mapHardcoverBookToBook(undefined)).toThrow(
      'Hardcover book data is undefined'
    );
  });

  it('maps the basic fields and the main author', () => {
    const book = mapHardcoverBookToBook(rawBook());
    expect(book).toMatchObject({
      id: '7',
      title: 'The Final Empire',
      description: 'Heist in a world of ash',
      cover: { url: 'https://img.test/cover.jpg' },
      averageRating: 0,
      series: [],
      editions: [],
      pageCount: 0,
      author: {
        id: 3,
        name: 'Brandon Sanderson',
        image: { url: 'https://img.test/bs.jpg' },
        biography: 'Writes a lot',
      },
    });
  });

  it('fills the author defaults when contributions are incomplete', () => {
    const book = mapHardcoverBookToBook(
      rawBook({ contributions: [{ author: {} }] })
    );
    expect(book.author).toEqual({
      id: 0,
      name: 'Unknown Author',
      image: { url: DEFAULT_COVER_IMAGE },
      biography: '',
    });
  });

  it('uses the top level author when there are no contributions', () => {
    const book = mapHardcoverBookToBook(
      rawBook({ contributions: [], author: { id: 9, name: 'Solo' } })
    );
    expect(book.author).toMatchObject({ id: 9, name: 'Solo' });
    expect(book.author.image.url).toBe(DEFAULT_COVER_IMAGE);
  });

  it('uses an empty author without any author data', () => {
    const book = mapHardcoverBookToBook({ id: 1 });
    expect(book).toMatchObject({
      id: '1',
      title: '',
      description: '',
      cover: { url: DEFAULT_COVER_IMAGE },
      author: { id: 0, name: 'Unknown Author' },
    });
    expect(mapHardcoverBookToBook({}).id).toBe('');
  });

  it('defaults the top level author fields', () => {
    const book = mapHardcoverBookToBook(
      rawBook({ contributions: undefined, author: {} })
    );
    expect(book.author).toMatchObject({ id: 0, name: 'Unknown Author' });
  });

  describe('series', () => {
    it('reads book_series first', () => {
      const book = mapHardcoverBookToBook(
        rawBook({
          book_series: [{ series: { id: 2, name: 'Mistborn' } }, {}],
        })
      );
      expect(book.series).toEqual([
        { id: 2, name: 'Mistborn' },
        { id: 0, name: '' },
      ]);
    });

    it('falls back to featured_series', () => {
      const book = mapHardcoverBookToBook(
        rawBook({ featured_series: { series: { id: 5, name: 'Cosmere' } } })
      );
      expect(book.series).toEqual([{ id: 5, name: 'Cosmere' }]);
      expect(
        mapHardcoverBookToBook(rawBook({ featured_series: { series: {} } }))
          .series
      ).toEqual([{ id: 0, name: '' }]);
    });
  });

  describe('editions', () => {
    it('merges book_series and own editions without duplicates', () => {
      const book = mapHardcoverBookToBook(
        rawBook({
          book_series: [
            { book: { editions: [rawEdition(1, 400), rawEdition(2, 250)] } },
            { book: {} },
          ],
          editions: [rawEdition(2, 999), rawEdition(3)],
        })
      );
      expect(book.editions?.map((e) => e.id)).toEqual([1, 2, 3]);
      expect(book.editions?.[1]).toMatchObject({
        pages: 250,
        cached_image: null,
        language: null,
      });
      expect(book.editions?.[2]?.pages).toBe(0);
      expect(book.pageCount).toBe(400);
    });
  });

  describe('with nebula data', () => {
    const nebula = (userData: Record<string, unknown>) =>
      ({ id: 7, averageRating: 4.2, userData }) as unknown as NebulaBook;

    it('copies rating, status and userData', () => {
      const book = mapHardcoverBookToBook(
        rawBook(),
        nebula({ status: 'READ', rating: 5 })
      );
      expect(book).toMatchObject({
        averageRating: 4.2,
        status: 'READ',
        userData: { status: 'READ', rating: 5 },
      });
    });

    it('applies the selected edition title, cover and pages', () => {
      const book = mapHardcoverBookToBook(
        rawBook({
          editions: [
            {
              ...rawEdition(11, 650),
              cached_image: { url: 'https://img.test/edition.jpg' },
            },
          ],
        }),
        nebula({ editionId: 11 })
      );
      expect(book).toMatchObject({
        title: 'Edition 11',
        cover: { url: 'https://img.test/edition.jpg' },
        pageCount: 650,
      });
    });
  });
});

describe('mapHardcoverBooksToList', () => {
  it('returns an empty list when the input is not an array', () => {
    expect(mapHardcoverBooksToList(undefined as unknown as unknown[])).toEqual(
      []
    );
  });

  it('pairs each book with its nebula book by id', () => {
    const list = mapHardcoverBooksToList(
      [rawBook(), rawBook({ id: 8 })],
      [{ id: 7, averageRating: 3 } as unknown as NebulaBook]
    );
    expect(list.map((b) => b.averageRating)).toEqual([3, 0]);
  });

  it('works without nebula books', () => {
    expect(mapHardcoverBooksToList([rawBook()])).toHaveLength(1);
  });
});

describe('mapHardcoverBookToBook fallbacks', () => {
  it('keeps the image of a plain author', () => {
    const book = mapHardcoverBookToBook(
      rawBook({
        contributions: undefined,
        author: {
          id: 2,
          name: 'Ana',
          image: { url: 'https://img.test/a.jpg' },
        },
      })
    );
    expect(book.author.image.url).toBe('https://img.test/a.jpg');
  });

  it('copies every edition field from the series and the book', () => {
    const edition = {
      id: 1,
      book_id: 7,
      title: 'E1',
      pages: 300,
      cached_image: { url: 'e1.jpg' },
      language: { language: 'es' },
    };
    const book = mapHardcoverBookToBook(
      rawBook({
        book_series: [
          { series: { id: 1, name: 'S' }, book: { editions: [edition] } },
          { series: { id: 2, name: 'T' }, book: { editions: [rawEdition(3)] } },
        ],
        editions: [{ ...edition, id: 2 }],
        image: { url: 'c.jpg', color: '#123456' },
      })
    );
    expect(book.editions).toEqual([
      edition,
      { ...rawEdition(3), pages: 0, cached_image: null, language: null },
      { ...edition, id: 2 },
    ]);
    expect(book.cover).toEqual({ url: 'c.jpg', color: '#123456' });
  });

  it('keeps the page count when the chosen edition has none', () => {
    const book = mapHardcoverBookToBook(
      rawBook({ editions: [rawEdition(1, 200), rawEdition(2, null)] }),
      { userData: { editionId: '2' } } as unknown as NebulaBook
    );
    expect(book.pageCount).toBe(200);
  });
});
