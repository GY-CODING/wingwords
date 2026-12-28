import { makeEdition } from '@/test-utils/builders';
import {
  findEditionById,
  getDisplayDataFromEdition,
} from './bookEditionHelpers';

const editions = [makeEdition({ id: 1 }), makeEdition({ id: 2 })];

describe('findEditionById', () => {
  it.each([
    ['numeric id', 2],
    ['string id', '2'],
  ])('finds the edition by %s', (_label, id) => {
    expect(findEditionById(editions, id)?.id).toBe(2);
  });

  it.each([
    ['no editions', undefined, 1],
    ['no id', editions, undefined],
    ['id 0', editions, 0],
    ['non numeric id', editions, 'abc'],
    ['unknown id', editions, 99],
  ])('returns null with %s', (_label, list, id) => {
    expect(findEditionById(list, id)).toBeNull();
  });
});

describe('getDisplayDataFromEdition', () => {
  it('uses the fallbacks without edition', () => {
    expect(getDisplayDataFromEdition(null, 'Book', 'fallback.jpg')).toEqual({
      title: 'Book',
      imageUrl: 'fallback.jpg',
    });
  });

  it('prefers the edition title and cached image', () => {
    const edition = makeEdition({
      title: 'Spanish edition',
      cached_image: {
        id: 1,
        url: 'edition.jpg',
        color: '',
        width: 1,
        height: 1,
        color_name: '',
      },
    });
    expect(getDisplayDataFromEdition(edition, 'Book', 'fallback.jpg')).toEqual({
      title: 'Spanish edition',
      imageUrl: 'edition.jpg',
    });
  });

  it('falls back image-only when the edition has no cached image', () => {
    expect(
      getDisplayDataFromEdition(makeEdition(), 'Book', 'fallback.jpg')
    ).toEqual({ title: 'Edition 1', imageUrl: 'fallback.jpg' });
  });
});
