import { makeBook, makeEdition } from '@/test-utils/builders';
import { DEFAULT_COVER_IMAGE } from '@/utils/constants/constants';
import type { UserData } from '@gycoding/nebula';
import { BookHelpers } from './HardcoverBook';

const withEdition = (editionId: number, pages: number | null = 250) =>
  makeBook({
    editions: [
      makeEdition({ id: 1, title: 'First', pages: null }),
      makeEdition({
        id: 2,
        title: 'Second',
        pages,
        cached_image: {
          id: 1,
          url: 'second.jpg',
          color: '',
          width: 1,
          height: 1,
          color_name: '',
        },
      }),
    ],
    userData: { editionId } as unknown as UserData,
  });

describe('BookHelpers', () => {
  describe('getSelectedEdition / hasSelectedEdition', () => {
    it('returns the edition selected in userData', () => {
      const book = withEdition(2);
      expect(BookHelpers.getSelectedEdition(book)?.title).toBe('Second');
      expect(BookHelpers.hasSelectedEdition(book)).toBe(true);
    });

    it.each([
      ['no userData', makeBook({ editions: [makeEdition()] })],
      [
        'no editions',
        makeBook({ userData: { editionId: 1 } as unknown as UserData }),
      ],
      ['an unknown edition', withEdition(99)],
    ])('returns null with %s', (_label, book) => {
      expect(BookHelpers.getSelectedEdition(book)).toBeNull();
      expect(BookHelpers.hasSelectedEdition(book)).toBe(false);
    });
  });

  describe('display data', () => {
    it('uses the selected edition title and cover', () => {
      const book = withEdition(2);
      expect(BookHelpers.getDisplayTitle(book)).toBe('Second');
      expect(BookHelpers.getDisplayCoverUrl(book)).toBe('second.jpg');
    });

    it('uses the book data without a selected edition', () => {
      const book = makeBook();
      expect(BookHelpers.getDisplayTitle(book)).toBe('Mistborn');
      expect(BookHelpers.getDisplayCoverUrl(book)).toBe(book.cover.url);
    });

    it('falls back to the default cover', () => {
      const book = makeBook({ cover: {} });
      expect(BookHelpers.getDisplayCoverUrl(book)).toBe(DEFAULT_COVER_IMAGE);
    });
  });

  describe('getEditionWithPages', () => {
    it('prefers the selected edition when it has pages', () => {
      expect(BookHelpers.getEditionWithPages(withEdition(2))?.id).toBe(2);
    });

    it('looks for the first edition with pages otherwise', () => {
      expect(BookHelpers.getEditionWithPages(withEdition(1))?.id).toBe(2);
      expect(BookHelpers.getEditionWithPages(withEdition(2, 0))).toBeNull();
    });

    it('returns null without editions', () => {
      expect(BookHelpers.getEditionWithPages(makeBook())).toBeNull();
    });
  });
});
