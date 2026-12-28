import type HardcoverBook from '@/domain/HardcoverBook';
import type { Edition } from '@/domain/HardcoverBook';

/** Edición de prueba; sobrescribe solo lo que importe en cada test. */
export const makeEdition = (overrides: Partial<Edition> = {}): Edition => ({
  id: 1,
  book_id: 10,
  title: 'Edition 1',
  pages: 300,
  cached_image: null,
  language: null,
  ...overrides,
});

/** Libro de prueba; sobrescribe solo lo que importe en cada test. */
export const makeBook = (
  overrides: Partial<HardcoverBook> = {}
): HardcoverBook => ({
  id: '10',
  title: 'Mistborn',
  series: [{ id: 1, name: 'Mistborn' }],
  cover: { url: 'https://img.test/cover.jpg' },
  pageCount: 500,
  author: {
    id: 1,
    name: 'Brandon Sanderson',
    image: { url: '' },
    biography: '',
  },
  description: '',
  averageRating: 0,
  ...overrides,
});
