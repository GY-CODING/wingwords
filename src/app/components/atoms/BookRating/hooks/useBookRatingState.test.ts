import { act, renderHook } from '@testing-library/react';
import { EBookStatus } from '@gycoding/nebula';
import { rateBook } from '@/app/actions/gy-books/books';
import { useCacheSync } from '@/hooks/cache/useCacheSync';
import { useUser } from '@/hooks/useUser';
import { useBookRatingState } from './useBookRatingState';

jest.mock('@/utils/logger', () => ({ logger: { error: jest.fn() } }));
jest.mock('@/app/actions/gy-books/books', () => ({ rateBook: jest.fn() }));
jest.mock('@/hooks/useUser', () => ({ useUser: jest.fn() }));
jest.mock('@/hooks/useRemoveBook', () => ({
  useRemoveBook: () => ({ handleDeleteBook: jest.fn(), isLoading: false }),
}));
jest.mock('@/hooks/cache/useCacheSync', () => {
  const { createCacheSyncMock } = jest.requireActual(
    '@/test-utils/cacheSyncMock'
  );
  const cacheSync = createCacheSyncMock();
  return { useCacheSync: () => cacheSync };
});

const mockRate = rateBook as jest.Mock;

const render = (props: Record<string, unknown>) =>
  renderHook(
    (p: Record<string, unknown>) =>
      useBookRatingState({
        bookId: '10',
        apiBook: null,
        isRatingLoading: false,
        isLoggedIn: true,
        ...p,
      } as never),
    { initialProps: props }
  );

beforeEach(() => {
  jest.clearAllMocks();
  (useUser as jest.Mock).mockReturnValue({
    data: { username: 'ana' },
    isLoading: false,
  });
});

describe('useBookRatingState', () => {
  it('starts empty for a book that is not in the library', () => {
    const { result } = render({});
    expect(result.current.state).toMatchObject({
      tempRating: 0,
      tempStatus: EBookStatus.RATE,
      tempReview: '',
      isProgressPercent: true,
    });
  });

  it('copies the saved reading data', () => {
    const { result, rerender } = render({
      apiBook: {
        userData: {
          rating: 4,
          status: EBookStatus.READING,
          startDate: '2026-01-01',
          endDate: '',
          review: 'Bien',
          progress: 120,
        },
      },
    });
    expect(result.current.state).toMatchObject({
      tempRating: 4,
      tempStatus: EBookStatus.READING,
      tempStartDate: '2026-01-01',
      tempReview: 'Bien',
      tempProgress: 120,
      isProgressPercent: false,
    });

    rerender({ apiBook: { userData: {} } });
    expect(result.current.state).toMatchObject({
      tempRating: 0,
      tempStatus: EBookStatus.WANT_TO_READ,
      tempStartDate: '',
      tempEndDate: '',
      tempReview: '',
      tempProgress: '0',
      isProgressPercent: false,
    });
  });

  it('shows a finished book at 100%', () => {
    const apiBook = { userData: { status: EBookStatus.READ, progress: 0.4 } };
    const { result } = render({ apiBook });
    expect(apiBook.userData.progress).toBe(1);
    expect(result.current.state.isProgressPercent).toBe(true);
  });

  it('saves, patches the page cache and syncs the library', async () => {
    const saved = {
      averageRating: 4.2,
      userData: { rating: 5, status: EBookStatus.READ, progress: 1 },
    };
    mockRate.mockResolvedValue(saved);
    const mutate = jest.fn();
    const apiBook = {
      title: 'Dune',
      userData: { status: EBookStatus.READING, progress: 0.5 },
    };
    const { result } = render({
      apiBook,
      mutate,
      selectedEdition: { id: 77 },
    });

    act(() => {
      result.current.handlers.setTempRating(5);
      result.current.handlers.setTempStatus(EBookStatus.READ);
      result.current.handlers.setTempProgress(50);
      result.current.setAnchorEl({} as HTMLElement);
      result.current.setDrawerOpen(true);
    });
    await act(() => result.current.handlers.handleApply());

    expect(mockRate).toHaveBeenCalledWith(
      expect.objectContaining({
        bookId: '10',
        rating: 5,
        status: EBookStatus.READ,
        progress: 0.5,
        editionId: '77',
      }),
      { username: 'ana', previous: apiBook.userData }
    );
    const [change, options] = mutate.mock.calls[0];
    expect(options).toEqual({ revalidate: false });
    expect(change(undefined)).toBe(saved);
    expect(change({ title: 'Dune', averageRating: 3 })).toEqual({
      title: 'Dune',
      userData: saved.userData,
      averageRating: 4.2,
    });
    expect(useCacheSync().bookSaved).toHaveBeenCalledWith(
      expect.objectContaining({ id: '10', title: 'Dune', averageRating: 4.2 })
    );
    expect(result.current.state.tempProgress).toBe(100);
    expect(result.current).toMatchObject({ anchorEl: null, drawerOpen: false });
  });

  it('keeps the average when the back sends none, and empty fields', async () => {
    mockRate.mockResolvedValue({ userData: {} });
    const mutate = jest.fn();
    const { result } = render({ mutate });
    act(() => result.current.handlers.setIsProgressPercent(false));
    act(() => result.current.handlers.setTempProgress(42));
    await act(() => result.current.handlers.handleApply());

    expect(mockRate.mock.calls[0][0]).toMatchObject({
      progress: 42,
      editionId: undefined,
    });
    expect(mockRate.mock.calls[0][1].previous).toBeUndefined();
    const [change] = mutate.mock.calls[0];
    expect(change({ averageRating: 3 }).averageRating).toBe(3);
    expect(result.current.state).toMatchObject({
      tempRating: 0,
      tempStatus: EBookStatus.WANT_TO_READ,
      tempProgress: '0',
    });
  });

  it('saves without a page cache or reading data in the answer', async () => {
    mockRate.mockResolvedValue({ averageRating: 4 });
    const { result } = render({});
    act(() => result.current.handlers.setTempRating(3));
    await act(() => result.current.handlers.handleApply());
    expect(useCacheSync().bookSaved).toHaveBeenCalled();
    expect(result.current.state.tempRating).toBe(3);
  });

  it('saves once on a double click and survives a failure', async () => {
    let fail!: (e: Error) => void;
    mockRate.mockReturnValue(new Promise((_, reject) => (fail = reject)));
    const { result } = render({});

    let first!: Promise<void>;
    act(() => {
      first = result.current.handlers.handleApply();
    });
    await act(() => result.current.handlers.handleApply());
    expect(mockRate).toHaveBeenCalledTimes(1);
    expect(result.current.state.isSubmitting).toBe(true);

    await act(async () => {
      fail(new Error('down'));
      await first;
    });
    expect(result.current.state.isSubmitting).toBe(false);
  });

  it('does nothing without a session', async () => {
    (useUser as jest.Mock).mockReturnValue({ data: null, isLoading: true });
    const { result } = render({});
    act(() => {
      result.current.handlers.setTempStartDate('2026-01-01');
      result.current.handlers.setTempEndDate('2026-02-01');
      result.current.handlers.setTempReview('x');
    });
    await act(() => result.current.handlers.handleApply());
    expect(mockRate).not.toHaveBeenCalled();
    expect(result.current.isUserLoading).toBe(true);
  });
});
