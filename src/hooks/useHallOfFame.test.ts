import { act, renderHook, waitFor } from '@testing-library/react';
import {
  addHallOfFameBook,
  removeHallOfFameBook,
} from '@/app/actions/gy-books/profile';
import { fetchJson } from '@/lib/http/fetchJson';
import { makeProfile } from '@/test-utils/profileFixtures';
import { SwrTestWrapper } from '@/test-utils/swrTestWrapper';
import { useHallOfFame } from './useHallOfFame';

jest.mock('@/lib/http/fetchJson', () => ({ fetchJson: jest.fn() }));
jest.mock('@/app/actions/gy-books/profile', () => ({
  addHallOfFameBook: jest.fn(),
  removeHallOfFameBook: jest.fn(),
}));
jest.mock('@/hooks/books/useHardcoverBatch', () => ({
  __esModule: true,
  default: (ids: string[]) => ({
    data: ids.map((id) => ({ id })),
    isLoading: false,
  }),
}));

const mockFetchJson = fetchJson as jest.Mock;
const mockAdd = addHallOfFameBook as jest.Mock;
const mockRemove = removeHallOfFameBook as jest.Mock;

async function renderLoaded() {
  const hook = renderHook(() => useHallOfFame('profile-1'), {
    wrapper: SwrTestWrapper,
  });
  await waitFor(() => expect(hook.result.current.data).not.toBeNull());
  return hook;
}

describe('useHallOfFame', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockFetchJson.mockResolvedValue(makeProfile());
  });

  it('takes the Hall of Fame from the profile', async () => {
    const { result } = await renderLoaded();

    expect(mockFetchJson).toHaveBeenCalledWith('/api/profiles/profile-1');
    expect(result.current.quote).toBe('So it goes');
    expect(result.current.books).toEqual([{ id: '123' }]);
  });

  it('adds a book and flags success', async () => {
    mockAdd.mockResolvedValue(undefined);
    const { result } = await renderLoaded();

    await act(() => result.current.handleAddBookToHallOfFame('999'));

    expect(mockAdd).toHaveBeenCalledWith('999');
    expect(result.current.isUpdatedAddToHallOfFame).toBe(true);
    expect(result.current.isErrorAddToHallOfFame).toBe(false);
  });

  it('flags an error when removing fails and refetches the profile', async () => {
    mockRemove.mockRejectedValue(new Error('down'));
    const { result } = await renderLoaded();
    const callsBefore = mockFetchJson.mock.calls.length;

    await act(() => result.current.handleDeleteBookToHallOfFame('123'));

    expect(result.current.isErrorDeleteToHallOfFame).toBe(true);
    expect(mockFetchJson.mock.calls.length).toBeGreaterThan(callsBefore);
  });
});
