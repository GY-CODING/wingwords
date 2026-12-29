import { renderHook, act } from '@testing-library/react';
import { useProfileFilters } from './useProfileFilters';
import { useSearchParams, useRouter } from 'next/navigation';
import { EBookStatus } from '@gycoding/nebula';

// Mock Next.js navigation
jest.mock('next/navigation', () => ({
  useSearchParams: jest.fn(),
  useRouter: jest.fn(),
}));

describe('useProfileFilters', () => {
  const mockSearchParams = {
    get: jest.fn(),
    toString: jest.fn(() => ''),
  };

  const mockRouter = {
    replace: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (useSearchParams as jest.Mock).mockReturnValue(mockSearchParams);
    (useRouter as jest.Mock).mockReturnValue(mockRouter);

    mockSearchParams.get.mockImplementation((key: string) => {
      const params: Record<string, string | null> = {};
      return params[key] || null;
    });
  });

  it('should initialize with default values', () => {
    const { result } = renderHook(() => useProfileFilters());

    expect(result.current.status).toBeNull();
    expect(result.current.author).toBe('');
    expect(result.current.series).toBe('');
    expect(result.current.rating).toBe(0);
    expect(result.current.search).toBe('');
    expect(result.current.orderBy).toBe('rating');
    expect(result.current.orderDirection).toBe('desc');
  });

  it('should handle status filter change', () => {
    const { result } = renderHook(() => useProfileFilters());

    act(() => {
      result.current.handleStatusFilterChange(EBookStatus.READING);
    });

    expect(mockRouter.replace).toHaveBeenCalled();
  });

  it('should handle search change', () => {
    const { result } = renderHook(() => useProfileFilters());

    act(() => {
      result.current.handleSearchChange('test book');
    });

    expect(mockRouter.replace).toHaveBeenCalled();
  });

  it('writes every filter to the URL', () => {
    const { result } = renderHook(() => useProfileFilters());

    act(() => result.current.handleAuthorFilterChange('Le Guin'));
    act(() => result.current.handleSeriesFilterChange('Earthsea'));
    act(() => result.current.handleRatingFilterChange(4));
    act(() => result.current.handleOrderByChange('title'));
    act(() => result.current.handleOrderDirectionChange('asc'));

    expect(result.current).toMatchObject({
      author: 'Le Guin',
      series: 'Earthsea',
      rating: 4,
      orderBy: 'title',
      orderDirection: 'asc',
    });
    const lastUrl = mockRouter.replace.mock.calls.at(-1)[0] as string;
    expect(lastUrl).toContain('author=Le+Guin');
    expect(lastUrl).toContain('orderDirection=asc');
  });

  it('follows the status when the URL changes', () => {
    const params: Record<string, string> = { status: EBookStatus.READ };
    mockSearchParams.get.mockImplementation(
      (key: string) => params[key] ?? null
    );
    const { result, rerender } = renderHook(() => useProfileFilters());
    expect(result.current.status).toBe(EBookStatus.READ);

    params.status = 'LOST';
    (useSearchParams as jest.Mock).mockReturnValue({ ...mockSearchParams });
    rerender();
    expect(result.current.status).toBeNull();

    (useSearchParams as jest.Mock).mockReturnValue({ ...mockSearchParams });
    rerender();
    expect(result.current.status).toBeNull();
  });

  it('clears every filter at once', () => {
    const { result } = renderHook(() => useProfileFilters());
    act(() => result.current.handleSearchChange('dune'));
    mockRouter.replace.mockClear();

    act(() => result.current.handleClearFilters());

    expect(result.current.search).toBe('');
    expect(result.current.status).toBeNull();
    expect(result.current.rating).toBe(0);
    expect(mockRouter.replace).toHaveBeenCalledTimes(1);
  });
});
