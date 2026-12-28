import { act, renderHook, waitFor } from '@testing-library/react';
import { SwrTestWrapper } from '@/test-utils/swrTestWrapper';
import { UUID } from 'crypto';
import { BookList, EListVisibility } from '@/domain/list.model';
import { updateList } from '@/app/actions/gy-books/lists';
import { fetchJson } from '@/lib/http/fetchJson';
import { useList } from './useList';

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
  addBookToList: jest.fn(),
  removeBookFromList: jest.fn(),
  deleteList: jest.fn(),
  updateList: jest.fn(),
}));
jest.mock('@/lib/http/fetchJson', () => ({ fetchJson: jest.fn() }));

const mockFetchJson = fetchJson as jest.Mock;
const mockUpdateList = updateList as jest.MockedFunction<typeof updateList>;

const LIST_ID = '0b6c1f9e-2f4a-4f7e-9b1a-1c2d3e4f5a6b' as UUID;

const serverList: BookList = {
  id: LIST_ID,
  name: 'Cosmere',
  description: 'Brandon Sanderson',
  visibility: EListVisibility.PRIVATE,
  order: 0,
  books: [
    { id: 'a', order: 0 },
    { id: 'b', order: 1 },
  ],
};

const toApi = (list: BookList) => ({
  ...list,
  books: list.books.map(({ id, order }) => ({ bookId: id, order })),
});

async function renderLoadedList() {
  const hook = renderHook(() => useList(LIST_ID), { wrapper: SwrTestWrapper });
  await waitFor(() => expect(hook.result.current.list).not.toBeNull());
  return hook;
}

describe('useList', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFetchJson.mockResolvedValue(toApi(serverList));
  });

  it('sends the full list when changing visibility', async () => {
    mockUpdateList.mockResolvedValue({
      ...serverList,
      visibility: EListVisibility.PUBLIC,
    });
    const { result } = await renderLoadedList();

    await act(() => result.current.setVisibility(EListVisibility.PUBLIC));

    expect(mockUpdateList).toHaveBeenCalledWith({
      id: LIST_ID,
      name: 'Cosmere',
      description: 'Brandon Sanderson',
      visibility: EListVisibility.PUBLIC,
      order: 0,
      books: [
        { bookId: 'a', order: 0 },
        { bookId: 'b', order: 1 },
      ],
    });
    expect(result.current.list?.visibility).toBe(EListVisibility.PUBLIC);
  });

  it('keeps visibility when reordering books', async () => {
    mockUpdateList.mockImplementation(async (payload) => ({
      ...serverList,
      books: payload.books.map((b) => ({ id: b.bookId, order: b.order })),
    }));
    const { result } = await renderLoadedList();

    await act(() => result.current.reorderBooks(['b', 'a']));

    expect(mockUpdateList).toHaveBeenCalledWith(
      expect.objectContaining({
        visibility: EListVisibility.PRIVATE,
        books: [
          { bookId: 'b', order: 0 },
          { bookId: 'a', order: 1 },
        ],
      })
    );
  });

  it('restores the server state when saving fails', async () => {
    mockUpdateList.mockRejectedValue(new Error('API down'));
    const { result } = await renderLoadedList();

    await act(() => result.current.setVisibility(EListVisibility.PUBLIC));

    await waitFor(() =>
      expect(result.current.list?.visibility).toBe(EListVisibility.PRIVATE)
    );
  });
});

describe('useList actions', () => {
  const actions = jest.requireMock('@/app/actions/gy-books/lists');

  beforeEach(() => {
    jest.clearAllMocks();
    mockFetchJson.mockResolvedValue(toApi(serverList));
  });

  it('adds a book and refreshes', async () => {
    const { result } = await renderLoadedList();
    await act(() => result.current.addBook('c'));
    expect(actions.addBookToList).toHaveBeenCalledWith(LIST_ID, 'c');
  });

  it('saves new meta data', async () => {
    mockUpdateList.mockResolvedValue({ ...serverList, name: 'Mistborn' });
    const { result } = await renderLoadedList();
    await act(() => result.current.updateMeta({ name: 'Mistborn' }));
    expect(result.current.list?.name).toBe('Mistborn');
  });

  it('removes a book optimistically, also when the call fails', async () => {
    const { result } = await renderLoadedList();
    await act(() => result.current.removeBook('a'));
    expect(actions.removeBookFromList).toHaveBeenCalledWith(LIST_ID, 'a');

    actions.removeBookFromList.mockRejectedValue(new Error('no'));
    await act(() => result.current.removeBook('b'));
    await waitFor(() => expect(result.current.list?.books).toHaveLength(2));
  });

  it('deletes the list', async () => {
    const { result } = await renderLoadedList();
    await act(() => result.current.deleteList());
    expect(actions.deleteList).toHaveBeenCalledWith(LIST_ID);
  });

  it('does nothing without a list', async () => {
    const { result } = renderHook(() => useList(null), {
      wrapper: SwrTestWrapper,
    });
    await act(async () => {
      await result.current.addBook('a');
      await result.current.removeBook('a');
      await result.current.deleteList();
      await result.current.reorderBooks(['a']);
      await result.current.updateMeta({ name: 'x' });
      await result.current.setVisibility(EListVisibility.PUBLIC);
    });
    expect(result.current).toMatchObject({ list: null, error: null });
    expect(actions.addBookToList).not.toHaveBeenCalled();
    expect(mockUpdateList).not.toHaveBeenCalled();
  });

  it('removes a book from a list that could not load', async () => {
    mockFetchJson.mockRejectedValue(new Error('down'));
    const { result } = renderHook(() => useList(LIST_ID), {
      wrapper: SwrTestWrapper,
    });
    await waitFor(() => expect(result.current.error).not.toBeNull());
    await act(() => result.current.removeBook('a'));
    expect(actions.removeBookFromList).toHaveBeenCalled();
  });
});
