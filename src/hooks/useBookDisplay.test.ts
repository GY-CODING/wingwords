import { renderHook } from '@testing-library/react';
import { DEFAULT_COVER_IMAGE } from '@/utils/constants/constants';
import { makeBook, makeEdition } from '@/test-utils/builders';
import { getBookDisplayData, useBookDisplay } from './useBookDisplay';

describe('getBookDisplayData', () => {
  it('returns null without a book', () => {
    expect(getBookDisplayData(null as never)).toBeNull();
  });

  it('prefers the chosen edition', () => {
    const book = makeBook({
      editions: [
        makeEdition({
          id: 5,
          title: 'Edición',
          pages: 420,
          cached_image: { url: 'e.jpg' } as never,
        }),
      ],
      userData: {
        editionId: '5',
        rating: 4,
        status: 'READ',
        progress: 1,
      } as never,
    });
    expect(getBookDisplayData(book)).toMatchObject({
      title: 'Edición',
      coverUrl: 'e.jpg',
      pageCount: 420,
      rating: 4,
      status: 'READ',
      progress: 1,
      hasUserData: true,
      hasSelectedEdition: true,
    });
  });

  it('falls back to an edition with pages, the book and the defaults', () => {
    const withPages = makeBook({
      editions: [makeEdition({ pages: 0 }), makeEdition({ id: 2, pages: 310 })],
    });
    expect(getBookDisplayData(withPages)?.pageCount).toBe(310);

    const bare = {
      ...makeBook({ title: '' }),
      author: undefined,
      cover: undefined,
      pageCount: undefined,
      editions: undefined,
    } as never;
    expect(getBookDisplayData(bare)).toMatchObject({
      title: 'Unknown Title',
      author: 'Unknown Author',
      coverUrl: DEFAULT_COVER_IMAGE,
      pageCount: 0,
      rating: 0,
      status: 'UNKNOWN',
      progress: 0,
      hasUserData: false,
      hasSelectedEdition: false,
    });

    const chosenWithoutPages = makeBook({
      editions: [makeEdition({ id: 3, title: '', pages: undefined as never })],
      cover: { url: '' },
      userData: { editionId: '3' } as never,
    });
    expect(getBookDisplayData(chosenWithoutPages)).toMatchObject({
      title: 'Mistborn',
      coverUrl: DEFAULT_COVER_IMAGE,
      pageCount: 500,
    });
  });

  it('memoises the data in the hook', () => {
    const book = makeBook();
    const { result, rerender } = renderHook(() => useBookDisplay(book));
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
  });
});
