import type HardcoverBook from '@/domain/HardcoverBook';
import { makeBook } from '@/test-utils/builders';
import reducer, {
  clearLibrary,
  invalidateLibrary,
  removeLibraryBook,
  selectIsLibraryCacheValid,
  setLibraryBooks,
  setLibraryError,
  setLibraryLoading,
  upsertLibraryBook,
} from './librarySlice';

type State = ReturnType<typeof reducer>;

const empty = reducer(undefined, { type: 'init' });
const loaded = (books: HardcoverBook[] = [], userId = 'u1'): State =>
  reducer(empty, setLibraryBooks({ books, userId }));

describe('librarySlice reducers', () => {
  it('starts idle and empty', () => {
    expect(empty).toEqual({
      books: [],
      status: 'idle',
      userId: null,
      error: null,
      cachedAt: null,
    });
  });

  it('marks the library as loading for a user and clears the error', () => {
    const state = reducer(
      reducer(empty, setLibraryError('boom')),
      setLibraryLoading('u1')
    );
    expect(state).toMatchObject({
      status: 'loading',
      userId: 'u1',
      error: null,
    });
  });

  it('stores the books and the cache time', () => {
    jest.spyOn(Date, 'now').mockReturnValue(1000);
    const state = loaded([makeBook()]);
    expect(state).toMatchObject({
      status: 'done',
      userId: 'u1',
      cachedAt: 1000,
    });
    expect(state.books).toHaveLength(1);
  });

  it('stores an error', () => {
    expect(reducer(empty, setLibraryError('boom'))).toMatchObject({
      status: 'error',
      error: 'boom',
    });
  });

  it('clears and invalidates', () => {
    expect(reducer(loaded([makeBook()]), clearLibrary())).toEqual(empty);
    expect(reducer(loaded(), invalidateLibrary()).cachedAt).toBeNull();
  });

  describe('upsertLibraryBook', () => {
    it('adds a new book first', () => {
      const state = reducer(
        loaded([makeBook({ id: '1' })]),
        upsertLibraryBook({ userId: 'u1', book: makeBook({ id: '2' }) })
      );
      expect(state.books.map((b) => b.id)).toEqual(['2', '1']);
    });

    it('merges an existing book, comparing ids as strings', () => {
      const state = reducer(
        loaded([makeBook({ id: '1', title: 'Old', pageCount: 100 })]),
        upsertLibraryBook({
          userId: 'u1',
          book: makeBook({ id: 1 as unknown as string, title: 'New' }),
        })
      );
      expect(state.books).toHaveLength(1);
      expect(state.books[0]).toMatchObject({ title: 'New' });
    });

    it('ignores another user', () => {
      const before = loaded();
      expect(
        reducer(before, upsertLibraryBook({ userId: 'u2', book: makeBook() }))
          .books
      ).toEqual([]);
    });
  });

  describe('removeLibraryBook', () => {
    it('removes the book of the same user', () => {
      const state = reducer(
        loaded([makeBook({ id: '1' }), makeBook({ id: '2' })]),
        removeLibraryBook({ userId: 'u1', bookId: '1' })
      );
      expect(state.books.map((b) => b.id)).toEqual(['2']);
    });

    it('ignores another user', () => {
      const state = reducer(
        loaded([makeBook({ id: '1' })]),
        removeLibraryBook({ userId: 'u2', bookId: '1' })
      );
      expect(state.books).toHaveLength(1);
    });
  });
});

describe('selectIsLibraryCacheValid', () => {
  const NOW = 1_000_000;
  const select = (library: State, userId: string | null = 'u1') =>
    selectIsLibraryCacheValid({ library }, userId);

  beforeEach(() => jest.spyOn(Date, 'now').mockReturnValue(NOW));
  afterEach(() => jest.restoreAllMocks());

  it('is valid within five minutes', () => {
    expect(select({ ...loaded(), cachedAt: NOW - 4 * 60 * 1000 })).toBe(true);
  });

  it('expires after five minutes', () => {
    expect(select({ ...loaded(), cachedAt: NOW - 5 * 60 * 1000 })).toBe(false);
  });

  it.each([
    ['no user', loaded(), null],
    ['another user', loaded(), 'u2'],
    [
      'a library that is not done',
      { ...loaded(), status: 'loading' as const },
      'u1',
    ],
    ['no cache time', { ...loaded(), cachedAt: null }, 'u1'],
  ])('is invalid with %s', (_label, state, userId) => {
    expect(select(state, userId)).toBe(false);
  });
});
