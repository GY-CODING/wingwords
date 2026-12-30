import React from 'react';
import { act, renderHook, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { EBookStatus } from '@gycoding/nebula';
import useSWR, { SWRConfig } from 'swr';
import type HardcoverBook from '@/domain/HardcoverBook';
import libraryReducer, { setLibraryBooks } from '@/store/librarySlice';
import { useCacheSync } from './useCacheSync';

const OWN_ID = 'me';

jest.mock('@/contexts/GyCodingUserContext', () => ({
  useGyCodingUser: () => ({ user: { id: 'me' } }),
}));

const book = (id: string, overrides: Partial<HardcoverBook> = {}) =>
  ({
    id,
    title: `Book ${id}`,
    userData: { status: EBookStatus.READING, rating: 0 },
    ...overrides,
  }) as unknown as HardcoverBook;

function setup() {
  const store = configureStore({ reducer: { library: libraryReducer } });
  store.dispatch(
    setLibraryBooks({ userId: OWN_ID, books: [book('1'), book('2')] })
  );
  const cache = new Map();
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <Provider store={store}>
      <SWRConfig value={{ provider: () => cache, dedupingInterval: 0 }}>
        {children}
      </SWRConfig>
    </Provider>
  );
  const { result } = renderHook(() => ({ sync: useCacheSync() }), { wrapper });
  const ids = () => store.getState().library.books.map((b) => String(b.id));
  return { store, result, ids };
}

describe('useCacheSync', () => {
  it('updates a library book in place, without refetching', async () => {
    const { store, result } = setup();

    await act(() =>
      result.current.sync.bookSaved({
        id: '1',
        userData: {
          status: EBookStatus.READ,
          rating: 5,
        } as HardcoverBook['userData'],
      })
    );

    const saved = store.getState().library.books.find((b) => b.id === '1');
    expect(saved?.userData?.status).toBe(EBookStatus.READ);
    expect(saved?.title).toBe('Book 1');
    expect(store.getState().library.cachedAt).not.toBeNull();
  });

  it('adds a new, complete book to the library', async () => {
    const { result, ids } = setup();

    await act(() => result.current.sync.bookSaved(book('3')));

    expect(ids()).toEqual(['3', '1', '2']);
  });

  it('keeps only the chosen edition of a saved book', async () => {
    const { store, result } = setup();
    const editions = [{ id: 7 }, { id: 8 }] as HardcoverBook['editions'];
    const saved = (id: string) =>
      store.getState().library.books.find((b) => b.id === id)?.editions;

    await act(async () => {
      await result.current.sync.bookSaved({
        id: '1',
        editions,
        userData: { editionId: '8' } as HardcoverBook['userData'],
      });
      await result.current.sync.bookSaved({ id: '2', editions });
    });

    expect(saved('1')).toEqual([{ id: 8 }]);
    expect(saved('2')).toEqual([]);
  });

  it('reloads the library when a new book comes without its data', async () => {
    const { store, result } = setup();

    await act(() => result.current.sync.bookSaved({ id: '9' }));

    expect(store.getState().library.cachedAt).toBeNull();
  });

  it('removes a book from the library', async () => {
    const { result, ids } = setup();

    await act(() => result.current.sync.bookRemoved('2'));

    expect(ids()).toEqual(['1']);
  });

  it('refetches friends, requests, feed and the other profile on friendship changes', async () => {
    const store = configureStore({ reducer: { library: libraryReducer } });
    const fetcher = jest.fn((key: string) => Promise.resolve(key));
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <Provider store={store}>
        <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
          {children}
        </SWRConfig>
      </Provider>
    );
    const watchedKeys = [
      '/api/friends',
      '/api/friends/requests',
      '/api/activity?page=0&size=50',
      '/api/profiles/friend-1',
      '/api/profiles/someone-else',
    ];
    const { result } = renderHook(
      () => {
        watchedKeys.forEach((key) => useSWR(key, fetcher));
        return useCacheSync();
      },
      { wrapper }
    );
    await waitFor(() =>
      expect(fetcher).toHaveBeenCalledTimes(watchedKeys.length)
    );
    fetcher.mockClear();

    await act(() => result.current.friendshipChanged('friend-1'));

    const refetched = fetcher.mock.calls.map(([key]) => key);
    expect(refetched).toEqual(expect.arrayContaining(watchedKeys.slice(0, 4)));
    expect(refetched).not.toContain('/api/profiles/someone-else');
  });
});
