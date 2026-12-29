import HardcoverBook from '@/domain/HardcoverBook';
import { shelfHighlight, toSceneBook } from './sceneBooks';

const book = (over: Partial<HardcoverBook> = {}): HardcoverBook =>
  ({
    id: '1',
    title: 'Dune',
    series: [],
    cover: { url: 'https://assets.hardcover.app/dune.jpg', color: '#C27A3A' },
    pageCount: 400,
    author: { id: 1, name: 'Frank Herbert', image: { url: '' }, biography: '' },
    description: '',
    averageRating: 4.3,
    userData: { status: 'READING', progress: 100, rating: 4.5 },
    ...over,
  }) as unknown as HardcoverBook;

describe('sceneBooks', () => {
  it('maps a library book to what the 3D scenes draw', () => {
    expect(toSceneBook(book())).toEqual({
      id: '1',
      title: 'Dune',
      author: 'Frank Herbert',
      color: '#c27a3a',
      coverUrl:
        '/api/hardcover/cover?url=https%3A%2F%2Fassets.hardcover.app%2Fdune.jpg',
      imageUrl: 'https://assets.hardcover.app/dune.jpg',
      pageCount: 400,
      pagesRead: 100,
      progress: 0.25,
      status: 'READING',
      rating: 4.5,
      averageRating: 4.3,
    });
  });

  it('falls back when data is missing', () => {
    const mapped = toSceneBook(
      book({
        cover: {},
        averageRating: undefined as unknown as number,
        userData: undefined,
        pageCount: 0,
      })
    );
    expect(mapped.color).toBe('#4a1d5e');
    expect(mapped.coverUrl).toBeNull();
    expect(mapped.progress).toBe(0);
    expect(mapped.status).toBe('UNKNOWN');
    expect(mapped.averageRating).toBe(0);
    expect(mapped.imageUrl).toBe('');
  });

  it('refuses a missing book', () => {
    expect(() => toSceneBook(undefined as unknown as HardcoverBook)).toThrow();
  });

  it('reads the cover colour even without a cover object', () => {
    expect(
      toSceneBook(
        book({ cover: undefined as unknown as HardcoverBook['cover'] })
      ).color
    ).toBe('#4a1d5e');
  });

  it('uses the colour of the chosen edition', () => {
    const mapped = toSceneBook(
      book({
        userData: { editionId: 9 } as unknown as HardcoverBook['userData'],
        editions: [
          {
            id: 9,
            book_id: 1,
            title: 'Dune (ES)',
            pages: 600,
            cached_image: {
              id: 1,
              url: 'https://assets.hardcover.app/es.jpg',
              color: '#112233',
              width: 1,
              height: 1,
              color_name: 'x',
            },
          },
        ],
      })
    );
    expect(mapped.title).toBe('Dune (ES)');
    expect(mapped.color).toBe('#112233');
    expect(mapped.pageCount).toBe(600);
  });

  it('highlights only when the filters remove books', () => {
    const a = book({ id: 'a' });
    const b = book({ id: 'b' });
    expect(shelfHighlight([a, b], [a, b])).toBeNull();
    expect(shelfHighlight([a, b], [b])).toEqual(new Set(['b']));
  });
});
