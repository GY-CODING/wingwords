import { configureStore } from '@reduxjs/toolkit';
import { renderHook, waitFor } from '@testing-library/react';
import React from 'react';
import { Provider } from 'react-redux';
import fetchBookById from '@/app/actions/book/fetchBookById';
import libraryReducer, { setLibraryBooks } from '@/store/librarySlice';
import { SwrTestWrapper } from '@/test-utils/swrTestWrapper';
import { useBookCovers } from './useBookCovers';
import useHardcoverBatch from './useHardcoverBatch';
import { librarySnapshot } from './librarySnapshot';
import useLibrary from './useLibrary';
import useMergedBook from './useMergedBook';
import useMergedBooksIncremental, {
  isMergedBooksKeyOf,
  mergedBooksKey,
} from './useMergedBooksIncremental';

jest.mock('@/app/actions/book/fetchBookById', () => jest.fn());
jest.mock('@/contexts/GyCodingUserContext', () => ({
  useGyCodingUser: jest.fn(() => ({ user: { id: 'me' } })),
}));
jest.mock('@/lib/http/fetchJson', () => {
  const actual = jest.requireActual('@/lib/http/fetchJson');
  return { ...actual, fetchJson: jest.fn(actual.fetchJson) };
});

const fetchMock = jest.fn();
const json = (body: unknown, ok = true, status = 200) => ({
  ok,
  status,
  json: async () => body,
  text: async () => 'error body',
});
const wrapper = SwrTestWrapper;

/** Routes each request: library pages by `page`, Hardcover by its body. */
function mockLibrary(
  pages: unknown[][],
  hardcover: (ids: string[]) => object[] = (ids) =>
    ids.map((id) => ({ id, title: `T${id}` }))
) {
  fetchMock.mockImplementation(async (url: string, init?: RequestInit) => {
    if (url.startsWith('/api/profiles/')) {
      const page = Number(new URL(url, 'http://x').searchParams.get('page'));
      return json(pages[page] ?? []);
    }
    const { ids } = JSON.parse(String(init?.body));
    return json(hardcover(ids));
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  librarySnapshot.clear();
  global.fetch = fetchMock;
});

describe('useBookCovers', () => {
  it('asks nothing without ids', () => {
    expect(
      renderHook(() => useBookCovers([]), { wrapper }).result.current
    ).toEqual({});
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('loads the covers by sorted ids', async () => {
    fetchMock.mockResolvedValue(json({ '1': 'a.jpg' }));
    const { result } = renderHook(() => useBookCovers(['2', '1']), { wrapper });
    await waitFor(() => expect(result.current).toEqual({ '1': 'a.jpg' }));
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      ids: ['1', '2'],
      covers: true,
    });
  });

  it('stays empty when the request fails', async () => {
    fetchMock.mockResolvedValue(json(null, false, 500));
    const { result } = renderHook(() => useBookCovers(['1']), { wrapper });
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(result.current).toEqual({});
  });
});

describe('useHardcoverBatch', () => {
  it('returns null without ids', () => {
    expect(
      renderHook(() => useHardcoverBatch(null), { wrapper }).result.current
    ).toEqual({ data: null, isLoading: false, error: null });
  });

  it('loads the books', async () => {
    fetchMock.mockResolvedValue(json([{ id: '1' }]));
    const { result } = renderHook(() => useHardcoverBatch(['1']), { wrapper });
    await waitFor(() => expect(result.current.data).toEqual([{ id: '1' }]));
  });

  it('keys the cache by the ids in any order', async () => {
    fetchMock.mockResolvedValue(json([{ id: '5' }, { id: '4' }]));
    const { result } = renderHook(() => useHardcoverBatch(['5', '4']), {
      wrapper,
    });
    await waitFor(() => expect(result.current.data).toHaveLength(2));
  });

  it('keeps an empty answer as an empty list', async () => {
    fetchMock.mockResolvedValue(json(null));
    const { result } = renderHook(() => useHardcoverBatch(['2']), { wrapper });
    await waitFor(() => expect(result.current.data).toEqual([]));
  });

  it('reports a failed request', async () => {
    fetchMock.mockResolvedValue(json(null, false, 502));
    const { result } = renderHook(() => useHardcoverBatch(['3']), { wrapper });
    await waitFor(() => expect(result.current.error?.message).toBe('HTTP 502'));
  });
});

describe('useMergedBook', () => {
  it('does nothing without an id', () => {
    expect(
      renderHook(() => useMergedBook(), { wrapper }).result.current.data
    ).toBeNull();
  });

  it('adds the reading data and the average to the Hardcover book', async () => {
    fetchMock.mockResolvedValue(
      json({ averageRating: 4.2, userData: { rating: 5 } })
    );
    (fetchBookById as jest.Mock).mockResolvedValue({
      id: '1',
      averageRating: 0,
    });
    const { result } = renderHook(() => useMergedBook('1'), { wrapper });
    await waitFor(() =>
      expect(result.current.data).toEqual({
        id: '1',
        averageRating: 4.2,
        userData: { rating: 5 },
      })
    );
  });

  it('keeps the Hardcover average without GY Books data', async () => {
    fetchMock.mockResolvedValue(json({}));
    (fetchBookById as jest.Mock).mockResolvedValue({
      id: '1',
      averageRating: 3,
    });
    const { result } = renderHook(() => useMergedBook('1'), { wrapper });
    await waitFor(() =>
      expect(result.current.data).toEqual({ id: '1', averageRating: 3 })
    );
  });

  it('reports an unexpected failure', async () => {
    const { fetchJson } = jest.requireMock('@/lib/http/fetchJson');
    fetchJson.mockImplementationOnce(() => {
      throw new Error('boom');
    });
    const { result } = renderHook(() => useMergedBook('9'), { wrapper });
    await waitFor(() => expect(result.current.error?.message).toBe('boom'));
  });

  it('uses whichever source answered', async () => {
    fetchMock.mockResolvedValue(json(null, false, 500));
    (fetchBookById as jest.Mock).mockResolvedValue({ id: '1' });
    const hardcoverOnly = renderHook(() => useMergedBook('1'), { wrapper });
    await waitFor(() =>
      expect(hardcoverOnly.result.current.data).toEqual({ id: '1' })
    );

    fetchMock.mockResolvedValue(json({ id: '2' }));
    (fetchBookById as jest.Mock).mockRejectedValue(new Error('down'));
    const gyOnly = renderHook(() => useMergedBook('2'), { wrapper });
    await waitFor(() =>
      expect(gyOnly.result.current.data).toEqual({ id: '2' })
    );
  });
});

describe('useMergedBooksIncremental', () => {
  it('builds keys per profile and page size', () => {
    expect(mergedBooksKey('p1', 5)).toEqual(['/api/merged-books/p1', 5]);
    expect(isMergedBooksKeyOf('p1')(['/api/merged-books/p1', 50])).toBe(true);
    expect(isMergedBooksKeyOf('p1')('/api/merged-books/p1')).toBe(false);
  });

  it('does nothing without a profile', () => {
    const { result } = renderHook(() => useMergedBooksIncremental(), {
      wrapper,
    });
    expect(result.current).toEqual({
      data: [],
      isLoading: false,
      error: null,
      isDone: false,
    });
  });

  it('pages the library and merges the reading data', async () => {
    mockLibrary([
      [{ id: '1', userData: { rating: 5 } }, { id: '2' }],
      [{ id: '3' }, { id: '' }],
      [{ id: '4' }],
    ]);
    const { result } = renderHook(() => useMergedBooksIncremental('p1', 2), {
      wrapper,
    });
    await waitFor(() => expect(result.current.isDone).toBe(true));
    expect(result.current.data.map((b) => b.id)).toEqual(['1', '2', '3', '4']);
    expect(result.current.data[0].userData).toEqual({ rating: 5 });
  });

  it('asks for one page and only for the editions that were chosen', async () => {
    mockLibrary([[{ id: '1', userData: { editionId: '10' } }, { id: '2' }]]);
    const { result } = renderHook(() => useMergedBooksIncremental('p11'), {
      wrapper,
    });
    await waitFor(() => expect(result.current.isDone).toBe(true));
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(JSON.parse(fetchMock.mock.calls[1][1].body)).toEqual({
      ids: ['1', '2'],
      editions: { '1': '10' },
    });
  });

  it('keeps the Hardcover reading data when the summary has none', async () => {
    mockLibrary([[{ id: '1' }]], () => [{ id: '1', userData: { rating: 2 } }]);
    const { result } = renderHook(() => useMergedBooksIncremental('p2', 5), {
      wrapper,
    });
    await waitFor(() => expect(result.current.data).toHaveLength(1));
    expect(result.current.data[0].userData).toEqual({ rating: 2 });
  });

  it('splits Hardcover requests in chunks of 150 and stops at 50 pages', async () => {
    const fullPage = (p: number) =>
      Array.from({ length: 4 }, (_, i) => ({ id: `${p}-${i}` }));
    mockLibrary(Array.from({ length: 60 }, (_, p) => fullPage(p)));
    const { result } = renderHook(() => useMergedBooksIncremental('p3', 4), {
      wrapper,
    });
    await waitFor(() => expect(result.current.isDone).toBe(true), {
      timeout: 3000,
    });
    expect(result.current.data).toHaveLength(200);
    const hardcoverCalls = fetchMock.mock.calls.filter(
      ([url]) => url === '/api/hardcover'
    );
    expect(hardcoverCalls).toHaveLength(2);
  });

  it('returns nothing for an empty library or summaries without ids', async () => {
    mockLibrary([]);
    const empty = renderHook(() => useMergedBooksIncremental('p4'), {
      wrapper,
    });
    await waitFor(() => expect(empty.result.current.isDone).toBe(true));
    expect(empty.result.current.data).toEqual([]);

    mockLibrary([[{ id: '' }]]);
    const noIds = renderHook(() => useMergedBooksIncremental('p5'), {
      wrapper,
    });
    await waitFor(() => expect(noIds.result.current.isDone).toBe(true));
    expect(noIds.result.current.data).toEqual([]);
  });

  it('treats a page that is not a list as empty', async () => {
    fetchMock.mockResolvedValue(json({ items: [] }));
    const { result } = renderHook(() => useMergedBooksIncremental('p6'), {
      wrapper,
    });
    await waitFor(() => expect(result.current.isDone).toBe(true));
    expect(result.current.data).toEqual([]);
  });

  it('reports a failed library or Hardcover request', async () => {
    fetchMock.mockResolvedValue(json(null, false, 500));
    const library = renderHook(() => useMergedBooksIncremental('p7'), {
      wrapper,
    });
    await waitFor(() =>
      expect(library.result.current.error?.message).toBe('HTTP 500: error body')
    );
    expect(library.result.current.isDone).toBe(true);

    fetchMock.mockImplementation(async (url: string) =>
      url === '/api/hardcover' ? json(null, false, 503) : json([{ id: '1' }])
    );
    const hardcover = renderHook(() => useMergedBooksIncremental('p8'), {
      wrapper,
    });
    await waitFor(() =>
      expect(hardcover.result.current.error?.message).toBe('Hardcover HTTP 503')
    );
  });
});

describe('useLibrary', () => {
  const makeStore = () =>
    configureStore({ reducer: { library: libraryReducer } });
  const withStore = (store: ReturnType<typeof makeStore>) =>
    function StoreWrapper({ children }: { children: React.ReactNode }) {
      return (
        <Provider store={store}>
          <SwrTestWrapper>{children}</SwrTestWrapper>
        </Provider>
      );
    };

  it('reads a valid cache without fetching', () => {
    const store = makeStore();
    store.dispatch(
      setLibraryBooks({ books: [{ id: '1' }] as never, userId: 'p1' })
    );
    const { result } = renderHook(() => useLibrary('p1'), {
      wrapper: withStore(store),
    });
    expect(result.current).toEqual({
      data: [{ id: '1' }],
      isLoading: false,
      isDone: true,
      error: null,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('fetches and stores the library of another profile', async () => {
    mockLibrary([[{ id: '1' }]]);
    const store = makeStore();
    const { result } = renderHook(() => useLibrary('p9'), {
      wrapper: withStore(store),
    });
    expect(store.getState().library.status).toBe('loading');
    await waitFor(() => expect(store.getState().library.status).toBe('done'));
    expect(result.current.data).toEqual([{ id: '1', title: 'T1' }]);
  });

  it('shows the saved own library until the real one arrives', async () => {
    librarySnapshot.save('me', [{ id: 'old' }] as never);
    mockLibrary([[{ id: '1' }]]);
    const store = makeStore();
    const { result } = renderHook(() => useLibrary('me'), {
      wrapper: withStore(store),
    });
    expect(result.current).toMatchObject({
      data: [{ id: 'old' }],
      isLoading: false,
    });
    const fresh = [{ id: '1', title: 'T1' }];
    await waitFor(() => expect(result.current.data).toEqual(fresh));
    expect(librarySnapshot.read('me')).toEqual(fresh);
  });

  it('keeps the saved library when the real one fails', async () => {
    librarySnapshot.save('me', [{ id: 'old' }] as never);
    fetchMock.mockResolvedValue(json(null, false, 500));
    const store = makeStore();
    const { result } = renderHook(() => useLibrary('me'), {
      wrapper: withStore(store),
    });
    await waitFor(() => expect(store.getState().library.status).toBe('error'));
    expect(result.current.data).toEqual([{ id: 'old' }]);
  });

  it('stores the error', async () => {
    fetchMock.mockResolvedValue(json(null, false, 500));
    const store = makeStore();
    renderHook(() => useLibrary('p10'), { wrapper: withStore(store) });
    await waitFor(() => expect(store.getState().library.status).toBe('error'));
  });

  it('does nothing without a user', () => {
    const store = makeStore();
    const { result } = renderHook(() => useLibrary(), {
      wrapper: withStore(store),
    });
    expect(result.current.data).toEqual([]);
    expect(store.getState().library.status).toBe('idle');
  });
});
