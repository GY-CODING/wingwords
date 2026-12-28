import { EBookStatus } from '@gycoding/nebula';
import { mapHardcoverToBook } from './BookToMO.mapper';

const rawBook = (overrides: Record<string, unknown> = {}) => ({
  id: 12,
  title: 'Oathbringer',
  description: 'Third book',
  release_date: '2017-11-14',
  image: { url: 'https://img.test/o.jpg' },
  book_series: [
    {
      series: { id: '4', name: 'Stormlight' },
      book: {
        editions: [
          {
            id: '100',
            book_id: '12',
            title: 'Hardcover',
            pages: 1200,
            cached_image: {
              id: 1,
              url: 'https://img.test/e.jpg',
              color: '#fff',
              width: 10,
              height: 20,
              color_name: 'white',
            },
            language: { language: 'English', id: 1 },
          },
          { id: '101', book_id: '12', title: 'Paperback' },
          {
            id: '102',
            book_id: '12',
            title: 'No url',
            cached_image: { id: 2 },
          },
        ],
      },
    },
  ],
  contributions: [
    {
      author: {
        id: '8',
        name: 'Sanderson',
        bio: 'Bio',
        image: { url: 'https://img.test/a.jpg' },
      },
    },
  ],
  ...overrides,
});

describe('mapHardcoverToBook (BookToMO.mapper)', () => {
  it('maps a complete book', () => {
    const book = mapHardcoverToBook(rawBook());
    expect(book).toMatchObject({
      id: '12',
      title: 'Oathbringer',
      description: 'Third book',
      releaseDate: '2017-11-14',
      pageCount: 0,
      status: EBookStatus.WANT_TO_READ,
      cover: { url: 'https://img.test/o.jpg' },
      series: { id: 4, name: 'Stormlight' },
      author: {
        id: 8,
        name: 'Sanderson',
        biography: 'Bio',
        image: { url: 'https://img.test/a.jpg' },
      },
    });
  });

  it('maps the editions and their optional fields', () => {
    const { editions } = mapHardcoverToBook(rawBook());
    expect(editions).toHaveLength(3);
    expect(editions?.[0]).toMatchObject({
      id: 100,
      book_id: 12,
      pages: 1200,
      language: { language: 'English', id: 1 },
      cached_image: { url: 'https://img.test/e.jpg', width: 10 },
    });
    expect(editions?.[1]).toMatchObject({
      pages: null,
      cached_image: null,
      language: null,
    });
    expect(editions?.[2]?.cached_image).toBeNull();
  });

  it('defaults everything that is missing', () => {
    const book = mapHardcoverToBook({ id: 1, title: 'Bare' });
    expect(book).toMatchObject({
      id: '1',
      description: '',
      releaseDate: '',
      cover: { url: '' },
      series: null,
      editions: undefined,
      author: { name: '', biography: '', image: { url: '' } },
    });
    expect(book.author.id).toBeNaN();
  });
});
