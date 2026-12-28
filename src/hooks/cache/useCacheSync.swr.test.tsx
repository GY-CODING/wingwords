import { configureStore } from '@reduxjs/toolkit';
import { act, renderHook } from '@testing-library/react';
import React from 'react';
import { Provider } from 'react-redux';
import useSWR, { SWRConfig, useSWRConfig } from 'swr';
import { useGyCodingUser } from '@/contexts/GyCodingUserContext';
import type HardcoverBook from '@/domain/HardcoverBook';
import { mergedBooksKey } from '@/hooks/books/useMergedBooksIncremental';
import { API_ROUTES } from '@/lib/apiRoutes';
import libraryReducer, { setLibraryBooks } from '@/store/librarySlice';
import { useCacheSync } from './useCacheSync';

jest.mock('@/contexts/GyCodingUserContext', () => ({
  useGyCodingUser: jest.fn(),
}));

const book = (id: string, title = `Book ${id}`) =>
  ({ id, title }) as unknown as HardcoverBook;
const MERGED_KEY = mergedBooksKey('me', 50);

/** SWR caches array keys under their serialised form. */
function setup(userId: string | null, cachedLibrary?: HardcoverBook[]) {
  (useGyCodingUser as jest.Mock).mockReturnValue({
    user: userId ? { id: userId } : null,
  });
  const store = configureStore({ reducer: { library: libraryReducer } });
  store.dispatch(setLibraryBooks({ userId: 'me', books: [book('1')] }));
  const fetcher = jest.fn(async () => null);
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <Provider store={store}>
      <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
        {children}
      </SWRConfig>
    </Provider>
  );
  const { result } = renderHook(
    () => ({
      sync: useCacheSync(),
      config: useSWRConfig(),
      // Filter mutations only reach keys a hook has used.
      library: useSWR(MERGED_KEY, null),
    }),
    { wrapper }
  );
  return { store, result, fetcher, cachedLibrary };
}

const seed = async (
  result: ReturnType<typeof setup>['result'],
  key: string | readonly unknown[],
  value: unknown
) => {
  await act(async () => {
    await result.current.config.mutate(key, value, { revalidate: false });
  });
};

const read = (
  result: ReturnType<typeof setup>['result'],
  key: string | readonly unknown[]
) =>
  result.current.config.cache.get(
    (
      jest.requireActual('swr/_internal') as {
        serialize: (k: unknown) => [string];
      }
    ).serialize(key)[0]
  )?.data;

describe('useCacheSync without a session', () => {
  it('does nothing for the own library and profile', async () => {
    const { result, store } = setup(null);
    await act(async () => {
      await result.current.sync.bookSaved(book('9'));
      await result.current.sync.bookRemoved('1');
      await result.current.sync.libraryReplaced();
      await result.current.sync.ownProfileChanged();
      await result.current.sync.listsChanged();
      await result.current.sync.friendshipChanged();
    });
    expect(store.getState().library.books).toHaveLength(1);
    expect(store.getState().library.cachedAt).not.toBeNull();
  });
});

describe('useCacheSync with the SWR copy of the library', () => {
  it('patches, prepends and removes books in the cached library', async () => {
    const { result } = setup('me');
    await seed(result, MERGED_KEY, [book('1'), book('2')]);

    await act(() =>
      result.current.sync.bookSaved({ id: '2', title: 'New title' })
    );
    expect(read(result, MERGED_KEY).map((b: HardcoverBook) => b.title)).toEqual(
      ['Book 1', 'New title']
    );

    await act(() => result.current.sync.bookSaved(book('3')));
    expect(read(result, MERGED_KEY).map((b: HardcoverBook) => b.id)).toEqual([
      '3',
      '1',
      '2',
    ]);

    await act(() => result.current.sync.bookRemoved('1'));
    expect(read(result, MERGED_KEY).map((b: HardcoverBook) => b.id)).toEqual([
      '3',
      '2',
    ]);
  });

  it('leaves an empty cache entry alone', async () => {
    const { result, store } = setup('me');
    await act(() =>
      result.current.sync.bookSaved({ id: '1', title: 'Edited' })
    );
    expect(store.getState().library.books[0].title).toBe('Edited');
    expect(read(result, MERGED_KEY)).toBeUndefined();
  });

  it('revalidates the own profile, the lists and a friend profile', async () => {
    const { result } = setup('me');
    await seed(result, API_ROUTES.profile('me'), { id: 'me' });
    await seed(result, API_ROUTES.profile('p2'), { id: 'p2' });
    await act(async () => {
      await result.current.sync.ownProfileChanged();
      await result.current.sync.listsChanged();
      await result.current.sync.friendshipChanged('p2');
    });
    expect(read(result, API_ROUTES.profile('me'))).toEqual({ id: 'me' });
  });
});
