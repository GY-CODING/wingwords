import { act, renderHook, waitFor } from '@testing-library/react';
import { SwrTestWrapper } from '@/test-utils/swrTestWrapper';
import { UUID } from 'crypto';
import { BookList, EListVisibility } from '@/domain/list.model';
import { updateList } from '@/app/actions/gy-books/lists';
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
}));
jest.mock('@/lib/http/fetchJson', () => ({ fetchJson: jest.fn() }));

const mockFetchJson = fetchJson as jest.Mock;
const mockUpdateList = updateList as jest.MockedFunction<typeof updateList>;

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

  it('reorders at once and only saves the lists that moved', async () => {
    mockUpdateList.mockImplementation(async (payload) =>
      makeList(payload.id, payload.order)
    );
    const { result } = await renderLoadedLists();

    await act(() => result.current.reorderLists(['b', 'a', 'c']));

    expect(result.current.lists.map((l) => l.id)).toEqual(['b', 'a', 'c']);
    expect(mockUpdateList).toHaveBeenCalledTimes(2);
    expect(mockUpdateList).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'b', order: 0 })
    );
    expect(mockUpdateList).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'a', order: 1 })
    );
  });

  it('does nothing when the order did not change', async () => {
    const { result } = await renderLoadedLists();

    await act(() => result.current.reorderLists(['a', 'b', 'c']));

    expect(mockUpdateList).not.toHaveBeenCalled();
  });

  it('restores the server order when saving fails', async () => {
    mockUpdateList.mockRejectedValue(new Error('API down'));
    const { result } = await renderLoadedLists();

    await act(() => result.current.reorderLists(['c', 'b', 'a']));

    await waitFor(() =>
      expect(result.current.lists.map((l) => l.id)).toEqual(['a', 'b', 'c'])
    );
  });
});
