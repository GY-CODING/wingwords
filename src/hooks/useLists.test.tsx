import { act, renderHook, waitFor } from '@testing-library/react';
import { SwrTestWrapper } from '@/test-utils/swrTestWrapper';
import { UUID } from 'crypto';
import { BookList, EListVisibility } from '@/domain/list.model';
import { moveList } from '@/app/actions/gy-books/lists';
import { fetchJson } from '@/lib/http/fetchJson';
import { useLists } from './useLists';

jest.mock('@/hooks/cache/useCacheSync', () => ({
  useCacheSync: () => {
    const { useSWRConfig } = jest.requireActual('swr');
    const { mutate } = useSWRConfig();
    const { createCacheSyncMock } = jest.requireActual(
      '@/test-utils/cacheSyncMock'
    );
    return createCacheSyncMock({
      listsChanged: () => mutate('/api/lists'),
    });
  },
}));
jest.mock('@/app/actions/gy-books/lists', () => ({
  createList: jest.fn(),
  updateList: jest.fn(),
  deleteList: jest.fn(),
  moveList: jest.fn(),
}));
jest.mock('@/lib/http/fetchJson', () => ({ fetchJson: jest.fn() }));

const mockFetchJson = fetchJson as jest.Mock;
const mockMoveList = moveList as jest.MockedFunction<typeof moveList>;

const makeList = (id: string, order: number): BookList => ({
  id: id as UUID,
  name: `List ${id}`,
  visibility: EListVisibility.PRIVATE,
  order,
  books: [],
});

const serverLists = [makeList('a', 0), makeList('b', 1), makeList('c', 2)];

const toApi = (lists: BookList[]) =>
  lists.map((list) => ({
    ...list,
    books: list.books.map(({ id, order }) => ({ bookId: id, order })),
  }));

async function renderLoadedLists() {
  const hook = renderHook(() => useLists(), { wrapper: SwrTestWrapper });
  await waitFor(() => expect(hook.result.current.lists).toHaveLength(3));
  return hook;
}

describe('useLists.reorderLists', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFetchJson.mockResolvedValue(toApi(serverLists));
  });

  it('reorders at once and saves the move with one call', async () => {
    const saved = [makeList('b', 0), makeList('a', 1), makeList('c', 2)];
    mockMoveList.mockResolvedValue(saved);
    const { result } = await renderLoadedLists();

    await act(() => result.current.reorderLists('b', 0));

    expect(result.current.lists.map((l) => l.id)).toEqual(['b', 'a', 'c']);
    expect(mockMoveList).toHaveBeenCalledTimes(1);
    expect(mockMoveList).toHaveBeenCalledWith('b', 0);
  });

  it('keeps the order the back returns', async () => {
    // The back reindexes everything: its answer wins over the optimistic one.
    mockMoveList.mockResolvedValue([
      makeList('c', 0),
      makeList('a', 1),
      makeList('b', 2),
    ]);
    const { result } = await renderLoadedLists();

    await act(() => result.current.reorderLists('c', 0));

    expect(result.current.lists.map((l) => l.id)).toEqual(['c', 'a', 'b']);
  });

  it('does nothing when the list stays in place', async () => {
    const { result } = await renderLoadedLists();

    await act(() => result.current.reorderLists('a', 0));

    expect(mockMoveList).not.toHaveBeenCalled();
  });

  it('restores the server order when saving fails', async () => {
    mockMoveList.mockRejectedValue(new Error('API down'));
    const { result } = await renderLoadedLists();

    await act(() => result.current.reorderLists('c', 0));

    await waitFor(() =>
      expect(result.current.lists.map((l) => l.id)).toEqual(['a', 'b', 'c'])
    );
  });
});
