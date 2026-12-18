import { DEFAULT_COVER_IMAGE } from '@/utils/constants/constants';
import { logger } from '@/utils/logger';
import { EBookStatus } from '@gycoding/nebula';
import { mapHardcoverToBook } from './books.mapper';

jest.mock('@/utils/logger', () => ({ logger: { warn: jest.fn() } }));

type ApiBook = Parameters<typeof mapHardcoverToBook>[0];

const apiBook = (overrides: Partial<ApiBook> = {}): ApiBook => ({
  id: '5',
  title: 'Elantris',
  image: { url: 'https://img.test/e.jpg', color_name: 'blue' },
  release_date: '2005-04-21',
  pages: 500,
  description: 'A city',
  contributions: [
    {
      author: {
        id: 3,
        name: 'Sanderson',
        image: { url: 'https://img.test/a.jpg', color_name: 'x' },
        biography: 'Bio',
      },
    },
  ],
  ...overrides,
});

describe('mapHardcoverToBook (books.mapper)', () => {
  beforeEach(() => jest.clearAllMocks());

  it('throws without data', () => {
    expect(() => mapHardcoverToBook(undefined as unknown as ApiBook)).toThrow(
      'Book data is undefined'
    );
  });

  it('maps a complete book', () => {
    expect(
      mapHardcoverToBook(
        apiBook({ featured_series: { series: { id: 2, name: 'Cosmere' } } })
      )
    ).toEqual({
      id: '5',
      title: 'Elantris',
      series: [{ id: 2, name: 'Cosmere' }],
      cover: { url: 'https://img.test/e.jpg' },
      pageCount: 500,
      author: {
        id: 3,
        name: 'Sanderson',
        image: { url: 'https://img.test/a.jpg' },
        biography: 'Bio',
      },
      description: 'A city',
      averageRating: 0,
      status: EBookStatus.WANT_TO_READ,
    });
  });

  it('defaults empty fields', () => {
    const book = mapHardcoverToBook(
      apiBook({
        pages: 0,
        description: '',
        contributions: [
          {
            author: {
              id: 1,
              name: 'X',
            } as ApiBook['contributions'][0]['author'],
          },
        ],
      })
    );
    expect(book).toMatchObject({
      pageCount: 0,
      description: '',
      series: [],
      author: { image: { url: '' }, biography: '' },
    });
  });

  describe('cover', () => {
    it('replaces non http urls and logs a warning', () => {
      const book = mapHardcoverToBook(
        apiBook({ image: { url: 'ftp://x', color_name: '' } })
      );
      expect(book.cover.url).toBe(DEFAULT_COVER_IMAGE);
      expect(logger.warn).toHaveBeenCalledWith(
        'Invalid book image URL',
        expect.anything()
      );
    });

    it('uses the default cover without image', () => {
      const book = mapHardcoverToBook(
        apiBook({ image: undefined as unknown as ApiBook['image'] })
      );
      expect(book.cover.url).toBe(DEFAULT_COVER_IMAGE);
      expect(logger.warn).not.toHaveBeenCalled();
    });
  });

  describe('without author', () => {
    it('builds an unknown author and keeps the cover', () => {
      const book = mapHardcoverToBook(
        apiBook({
          contributions: [],
          pages: 0,
          description: '',
          featured_series: { series: { id: 2, name: 'Cosmere' } },
        })
      );
      expect(book).toMatchObject({
        author: { id: 0, name: 'Unknown Author' },
        series: [{ id: 2, name: 'Cosmere' }],
        cover: { url: 'https://img.test/e.jpg' },
        pageCount: 0,
        description: '',
      });
    });

    it('defaults cover and series', () => {
      const book = mapHardcoverToBook(
        apiBook({
          contributions: [],
          image: undefined as unknown as ApiBook['image'],
        })
      );
      expect(book.cover.url).toBe(DEFAULT_COVER_IMAGE);
      expect(book.series).toEqual([]);
    });
  });
});
