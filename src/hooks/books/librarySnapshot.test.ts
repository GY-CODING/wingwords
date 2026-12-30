import { librarySnapshot } from './librarySnapshot';

const books = [{ id: '1' }] as never;

describe('librarySnapshot', () => {
  beforeEach(() => librarySnapshot.clear());
  afterEach(() => jest.restoreAllMocks());

  it('gives the library back only to its reader', () => {
    librarySnapshot.save('ana', books);
    expect(librarySnapshot.read('ana')).toEqual(books);
    expect(librarySnapshot.read('leo')).toEqual([]);
    expect(librarySnapshot.exists()).toBe(true);
    librarySnapshot.clear();
    expect(librarySnapshot.exists()).toBe(false);
    expect(librarySnapshot.read('ana')).toEqual([]);
  });

  it('writes the same library once', () => {
    const write = jest.spyOn(Storage.prototype, 'setItem');
    librarySnapshot.save('ana', books);
    librarySnapshot.save('ana', books);
    expect(write).toHaveBeenCalledTimes(1);
  });

  it('works without storage', () => {
    const refuse = () => {
      throw new Error('denied');
    };
    jest.spyOn(Storage.prototype, 'setItem').mockImplementation(refuse);
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(refuse);
    jest.spyOn(Storage.prototype, 'removeItem').mockImplementation(refuse);
    expect(() => librarySnapshot.save('ana', books)).not.toThrow();
    expect(librarySnapshot.read('ana')).toEqual([]);
    expect(librarySnapshot.exists()).toBe(false);
  });
});
