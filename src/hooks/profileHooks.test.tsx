import { act, renderHook, waitFor } from '@testing-library/react';
import { mutate } from 'swr';
import fetchAuthorById from '@/app/actions/book/fetchAuthorById';
import {
  setHallOfFameQuote,
  updateBiography,
} from '@/app/actions/gy-books/profile';
import { useCacheSync } from '@/hooks/cache/useCacheSync';
import { API_ROUTES } from '@/lib/apiRoutes';
import { useAuthor } from './useAuthor';
import { useBiography } from './useBiography';
import { useProfile, useProfileCache } from './useProfile';
import { useStatsFromBooks } from './useStatsFromBooks';
import { useUpdateHallOfFame } from './useUpdateHallOfFame';
import { useUserQuote } from './useUserQuote';

jest.mock('swr', () => ({ __esModule: true, mutate: jest.fn() }));
jest.mock('@/utils/logger', () => ({ logger: { error: jest.fn() } }));
jest.mock('@/app/actions/book/fetchAuthorById', () => jest.fn());
jest.mock('@/app/actions/gy-books/profile', () => ({
  updateBiography: jest.fn(),
  setHallOfFameQuote: jest.fn(),
}));
jest.mock('@/hooks/cache/useCacheSync', () => {
  const { createCacheSyncMock } = jest.requireActual(
    '@/test-utils/cacheSyncMock'
  );
  const cacheSync = createCacheSyncMock();
  return { useCacheSync: () => cacheSync };
});
jest.mock('./useProfile', () => {
  const cache = { update: jest.fn(), revalidate: jest.fn() };
  return { useProfile: jest.fn(), useProfileCache: () => cache };
});

beforeEach(() => jest.clearAllMocks());

describe('useUserQuote', () => {
  it('reads the quote of the profile', () => {
    (useProfile as jest.Mock).mockReturnValue({
      profile: { hallOfFame: { quote: 'So it goes' } },
      isLoading: false,
    });
    expect(renderHook(() => useUserQuote('p1')).result.current).toEqual({
      quote: 'So it goes',
      isLoading: false,
    });
  });

  it('is empty while the profile loads', () => {
    (useProfile as jest.Mock).mockReturnValue({
      profile: null,
      isLoading: true,
    });
    expect(renderHook(() => useUserQuote('p1')).result.current.quote).toBe('');
  });
});

describe('useStatsFromBooks', () => {
  it('returns empty stats without books', () => {
    const { result } = renderHook(() => useStatsFromBooks(undefined, true));
    expect(result.current).toMatchObject({
      isLoading: true,
      error: null,
      data: { totalBooks: 0 },
    });
    expect(
      renderHook(() => useStatsFromBooks([], false)).result.current.data
    ).toMatchObject({ totalPages: 0 });
  });

  it('computes the stats of the books', () => {
    const books = [
      { id: '1', title: 'A', pageCount: 10, userData: { status: 'READ' } },
    ] as never;
    expect(
      renderHook(() => useStatsFromBooks(books, false)).result.current.data
    ).toMatchObject({ totalBooks: 1, totalPages: 10 });
  });
});

describe('useUpdateHallOfFame', () => {
  const cache = useProfileCache();

  it('updates the quote optimistically and saves it', async () => {
    const { result } = renderHook(() => useUpdateHallOfFame('p1'));
    await act(() => result.current.handleUpdateHallOfFame('Hola'));

    const change = (cache.update as jest.Mock).mock.calls[0][1];
    expect(change({ hallOfFame: { books: ['1'], quote: '' } })).toEqual({
      hallOfFame: { books: ['1'], quote: 'Hola' },
    });
    expect(setHallOfFameQuote).toHaveBeenCalledWith('Hola');
    expect(cache.revalidate).toHaveBeenCalledWith('p1');
    expect(result.current.isUpdated).toBe(true);
    expect(result.current.isLoading).toBe(false);
  });

  it('flags the error and rethrows', async () => {
    (setHallOfFameQuote as jest.Mock).mockRejectedValue(new Error('no'));
    const { result } = renderHook(() => useUpdateHallOfFame('p1'));
    await act(async () => {
      await expect(result.current.handleUpdateHallOfFame('x')).rejects.toThrow(
        'no'
      );
    });
    expect(result.current.isError).toBe(true);
    act(() => {
      result.current.setIsError(false);
      result.current.setIsUpdated(true);
    });
    expect(result.current).toMatchObject({ isError: false, isUpdated: true });
  });
});

describe('useBiography', () => {
  it('saves the biography and patches the own profile cache', async () => {
    const { result } = renderHook(() => useBiography());
    await act(async () => {
      await expect(result.current.handleUpdateBiography('Nueva')).resolves.toBe(
        true
      );
    });

    expect(updateBiography).toHaveBeenCalledWith('Nueva');
    const [key, change, options] = (mutate as jest.Mock).mock.calls[0];
    expect(key).toBe(API_ROUTES.me);
    expect(options).toEqual({ revalidate: false });
    expect(change({ id: 'p1', biography: '' })).toEqual({
      id: 'p1',
      biography: 'Nueva',
    });
    expect(change(undefined)).toBeUndefined();
    expect(useCacheSync().ownProfileChanged).toHaveBeenCalled();
    expect(result.current.isUpdated).toBe(true);
  });

  it('flags a failed save', async () => {
    (updateBiography as jest.Mock).mockRejectedValue(new Error('no'));
    const { result } = renderHook(() => useBiography());
    await act(async () => {
      await expect(result.current.handleUpdateBiography('x')).resolves.toBe(
        false
      );
    });
    expect(result.current).toMatchObject({
      isError: true,
      isUpdated: false,
      isLoading: false,
    });
    act(() => {
      result.current.setIsError(false);
      result.current.setIsUpdated(true);
    });
    expect(result.current.isUpdated).toBe(true);
  });
});

describe('useAuthor', () => {
  it('loads the author', async () => {
    (fetchAuthorById as jest.Mock).mockResolvedValue({ id: 1, name: 'A' });
    const { result } = renderHook(() => useAuthor(1));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current).toEqual({
      author: { id: 1, name: 'A' },
      isLoading: false,
      notFound: false,
    });
  });

  it('flags an unknown author', async () => {
    (fetchAuthorById as jest.Mock).mockResolvedValue(null);
    const { result } = renderHook(() => useAuthor(2));
    await waitFor(() => expect(result.current.notFound).toBe(true));
  });

  it('ignores an answer that arrives after unmounting', async () => {
    let resolve!: (v: unknown) => void;
    (fetchAuthorById as jest.Mock).mockReturnValue(
      new Promise((r) => (resolve = r))
    );
    const { result, unmount } = renderHook(() => useAuthor(3));
    unmount();
    await act(async () => resolve({ id: 3 }));
    expect(result.current.author).toBeNull();
  });
});
