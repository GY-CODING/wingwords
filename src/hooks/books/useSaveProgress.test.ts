import { act, renderHook } from '@testing-library/react';
import { rateBook } from '@/app/actions/gy-books/books';
import { useUser } from '@/hooks/useUser';
import { readingBook } from '@/test-utils/readingBook';
import { progressToStore, useSaveProgress } from './useSaveProgress';

const mockBookSaved = jest.fn();
jest.mock('@/app/actions/gy-books/books', () => ({ rateBook: jest.fn() }));
jest.mock('@/hooks/useUser', () => ({ useUser: jest.fn() }));
jest.mock('@/hooks/cache/useCacheSync', () => ({
  useCacheSync: () => ({ bookSaved: mockBookSaved }),
}));
jest.mock('@/utils/logger', () => ({ logger: { error: jest.fn() } }));

const mockRate = rateBook as jest.Mock;
const book = readingBook('b1', { status: 'READING', rating: 4, progress: 10 });
const setup = (b = book) => renderHook(() => useSaveProgress(b)).result;

beforeEach(() => {
  jest.clearAllMocks();
  (useUser as jest.Mock).mockReturnValue({ data: { username: 'ana' } });
  mockRate.mockResolvedValue({ userData: { status: 'READING', progress: 50 } });
});

describe('progressToStore', () => {
  it('stores pages, and ratios where a page would be misread', () => {
    expect(progressToStore(120, 300)).toBe(120);
    expect(progressToStore(1, 200)).toBe(0.005);
    expect(progressToStore(300, 300)).toBe(1);
    expect(progressToStore(42, 0)).toBe(0.42);
  });
});

describe('useSaveProgress', () => {
  it('saves the page, keeps the rating and updates the library', async () => {
    const result = setup();
    await act(async () => {
      expect(await result.current.saveProgress(50, 300)).toBe(true);
    });
    expect(mockRate).toHaveBeenCalledWith(
      { bookId: 'b1', rating: 4, status: 'READING', progress: 50 },
      { username: 'ana', previous: book.userData }
    );
    expect(mockBookSaved).toHaveBeenCalledWith({
      id: 'b1',
      userData: { status: 'READING', progress: 50 },
    });
  });

  it('finishes the book today, or on the date it already had', async () => {
    jest
      .useFakeTimers({
        doNotFake: ['setTimeout', 'setInterval', 'queueMicrotask', 'nextTick'],
      })
      .setSystemTime(new Date(2026, 11, 29, 12));
    const fresh = setup();
    await act(async () => {
      await fresh.current.finish();
    });
    expect(mockRate.mock.calls[0][0]).toMatchObject({
      status: 'READ',
      progress: 1,
      endDate: '2026-12-29',
    });
    const dated = setup(readingBook('b2', { endDate: '2026-01-05' }));
    await act(async () => {
      await dated.current.finish();
    });
    expect(mockRate.mock.calls[1][0]).toMatchObject({
      rating: 0,
      endDate: '2026-01-05',
    });
    jest.useRealTimers();
  });

  it('says so when it fails', async () => {
    mockRate.mockRejectedValue(new Error('down'));
    const result = setup(readingBook('b3'));
    await act(async () => {
      expect(await result.current.saveProgress(5, 300)).toBe(false);
    });
    expect(result.current.failed).toBe(true);
    expect(result.current.isSaving).toBe(false);
  });

  it('ignores a second click and visitors without a session', async () => {
    const result = setup();
    mockRate.mockResolvedValue({});
    await act(async () => {
      const first = result.current.saveProgress(5, 300);
      expect(await result.current.saveProgress(5, 300)).toBe(false);
      await first;
    });
    expect(mockRate).toHaveBeenCalledTimes(1);
    expect(mockBookSaved).not.toHaveBeenCalled();

    (useUser as jest.Mock).mockReturnValue({ data: null });
    const visitor = setup();
    await act(async () => {
      expect(await visitor.current.saveProgress(5, 300)).toBe(false);
    });
    expect(mockRate).toHaveBeenCalledTimes(1);
  });

  it('starts from zero on a book without reading data', async () => {
    const result = setup({ ...book, userData: undefined });
    await act(async () => {
      await result.current.saveProgress(5, 300);
      await result.current.finish();
    });
    expect(mockRate.mock.calls[0][0]).toMatchObject({ rating: 0, progress: 5 });
    expect(mockRate.mock.calls[1][0]).toMatchObject({ rating: 0, progress: 1 });
  });
});
