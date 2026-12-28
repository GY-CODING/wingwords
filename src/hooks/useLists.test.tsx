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

describe('useLists actions', () => {
  const actions = jest.requireMock('@/app/actions/gy-books/lists');

  beforeEach(() => {
    jest.clearAllMocks();
    mockFetchJson.mockResolvedValue(toApi(serverLists));
  });

  it('creates a list or returns null when it fails', async () => {
    const { result } = await renderLoadedLists();
    actions.createList.mockResolvedValueOnce(makeList('d', 3));
    await act(async () => {
      await expect(
        result.current.createList({ name: 'D' } as never)
      ).resolves.toMatchObject({ id: 'd' });
    });
    actions.createList.mockRejectedValueOnce(new Error('no'));
    await act(async () => {
      await expect(
        result.current.createList({ name: 'E' } as never)
      ).resolves.toBeNull();
    });
    expect(result.current.isCreating).toBe(false);
  });

  it('updates a list in place or returns null when it fails', async () => {
    const { result } = await renderLoadedLists();
    const renamed = { ...serverLists[1], name: 'Bee' };
    actions.updateList.mockResolvedValueOnce(renamed);
    mockFetchJson.mockResolvedValue(
      toApi([serverLists[0], renamed, serverLists[2]])
    );
    await act(async () => {
      await result.current.updateList(serverLists[1], { name: 'Bee' });
    });
    expect(result.current.lists.map((l) => l.name)).toEqual([
      'List a',
      'Bee',
      'List c',
    ]);

    actions.updateList.mockRejectedValueOnce(new Error('no'));
    await act(async () => {
      await expect(
        result.current.updateList(serverLists[0], { name: 'x' })
      ).resolves.toBeNull();
    });
  });

  it('changes the visibility at once', async () => {
    const { result } = await renderLoadedLists();
    const visible = { ...serverLists[0], visibility: EListVisibility.PUBLIC };
    actions.updateList.mockResolvedValueOnce(visible);
    mockFetchJson.mockResolvedValue(toApi([visible, ...serverLists.slice(1)]));
    await act(() =>
      result.current.setVisibility(serverLists[0], EListVisibility.PUBLIC)
    );
    expect(result.current.lists[0].visibility).toBe(EListVisibility.PUBLIC);
  });

  it('deletes a list, also when the call fails', async () => {
    const { result } = await renderLoadedLists();
    await act(() => result.current.deleteList('a'));
    expect(actions.deleteList).toHaveBeenCalledWith('a');
    actions.deleteList.mockRejectedValueOnce(new Error('no'));
    await act(() => result.current.deleteList('b'));
    expect(result.current.isDeleting).toBe(false);
  });

  it('ignores an unknown list and works before loading', async () => {
    const { result } = await renderLoadedLists();
    await act(() => result.current.reorderLists('zzz', 0));
    expect(mockMoveList).not.toHaveBeenCalled();

    mockFetchJson.mockRejectedValue(new Error('down'));
    const empty = renderHook(() => useLists(), { wrapper: SwrTestWrapper });
    await waitFor(() => expect(empty.result.current.error).not.toBeNull());
    await act(async () => {
      await empty.result.current.reorderLists('a', 1);
      await empty.result.current.deleteList('a');
      await empty.result.current.setVisibility(
        serverLists[0],
        EListVisibility.PUBLIC
      );
    });
    expect(empty.result.current.lists).toEqual([]);
  });
});
