import { act, renderHook, waitFor } from '@testing-library/react';
import { useRouter, useSearchParams } from 'next/navigation';
import queryAuthors from '@/app/actions/book/queryAuthors';
import queryBooks from '@/app/actions/book/queryBooks';
import { makeBook } from '@/test-utils/builders';
import { useBooksFilters } from './useBooksFilters';
import { useBooksSearch } from './useBooksSearch';

jest.mock('next/navigation', () => ({
  useSearchParams: jest.fn(),
  useRouter: jest.fn(),
}));
jest.mock('@/app/actions/book/queryBooks', () => ({
  __esModule: true,
  default: jest.fn(),
}));
jest.mock('@/app/actions/book/queryAuthors', () => ({
  __esModule: true,
  default: jest.fn(),
}));
jest.mock('@/hooks/useDebounce', () => ({ useDebounce: (v: unknown) => v }));

const book = (id: string, title: string, extra: object = {}) =>
  makeBook({ id, title, ...extra });

describe('useBooksFilters', () => {
  const books = [
    book('1', 'Beta', {
      author: { name: 'Leo' },
      series: [{ name: 'S' }],
      averageRating: 3,
    }),
    book('2', 'Alfa', {
      author: { name: 'Ana' },
      series: [],
      averageRating: undefined,
    }),
    book('3', 'Gamma', {
      author: undefined,
      series: undefined,
      averageRating: 5,
    }),
  ];
  const ids = (r: { current: { filteredBooks: { id: string }[] } }) =>
    r.current.filteredBooks.map((b) => b.id);

  it('lists authors and keeps the search order by default', () => {
    const { result } = renderHook(() => useBooksFilters(books));
    expect(result.current.filterOptions.authorOptions).toEqual(['Ana', 'Leo']);
    expect(ids(result)).toEqual(['1', '2', '3']);
    expect(result.current.activeFiltersCount).toBe(0);
  });

  it('filters by author and series and sorts', () => {
    const { result } = renderHook(() => useBooksFilters(books));

    act(() => result.current.setAuthor('Leo'));
    expect(ids(result)).toEqual(['1']);
    act(() => result.current.setAuthor(''));

    act(() => result.current.setSeries('series_only'));
    expect(ids(result)).toEqual(['1']);
    act(() => result.current.setSeries('standalone'));
    expect(ids(result)).toEqual(['2', '3']);
    act(() => result.current.setSeries('all'));

    act(() => result.current.setSortBy('rating_desc'));
    expect(ids(result)).toEqual(['3', '1', '2']);
    act(() => result.current.setSortBy('title_asc'));
    expect(ids(result)).toEqual(['2', '1', '3']);
    act(() => result.current.setSortBy('title_desc'));
    expect(ids(result)).toEqual(['3', '1', '2']);

    act(() => result.current.setAuthor('Ana'));
    act(() => result.current.setSeries('standalone'));
    expect(result.current.activeFiltersCount).toBe(3);
    act(() => result.current.resetFilters());
    expect(result.current.activeFiltersCount).toBe(0);
  });
});

describe('useBooksSearch', () => {
  const replace = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue({ replace });
  });

  const render = (query: string) => {
    const params = new URLSearchParams(query);
    (useSearchParams as jest.Mock).mockReturnValue(params);
    return renderHook(() => useBooksSearch());
  };

  it('does not search an empty query', () => {
    const { result } = render('');
    expect(result.current).toMatchObject({ query: '', hasSearched: false });
    expect(queryBooks).not.toHaveBeenCalled();
    expect(replace).toHaveBeenCalledWith('/books?');
  });

  it('searches books from the URL and authors on demand', async () => {
    (queryBooks as jest.Mock).mockResolvedValue([{ id: 'b1' }]);
    (queryAuthors as jest.Mock).mockResolvedValue([{ id: 7, name: 'Ana' }]);
    const { result } = render('q=dune&page=2');

    await waitFor(() => expect(result.current.books).toEqual([{ id: 'b1' }]));
    const form = (queryBooks as jest.Mock).mock.calls[0][0] as FormData;
    expect(form.get('title')).toBe('dune');
    expect(result.current).toMatchObject({
      hasSearched: true,
      isLoading: false,
    });
    expect(replace).toHaveBeenCalledWith('/books?q=dune&page=2');

    act(() => result.current.setSearchMode('authors'));
    await waitFor(() => expect(result.current.authors).toHaveLength(1));
    expect(queryAuthors).toHaveBeenCalledWith('dune');
    expect(result.current.books).toEqual([]);

    act(() => result.current.setQuery('  '));
    await waitFor(() => expect(result.current.hasSearched).toBe(false));
    expect(result.current.authors).toEqual([]);
  });

  it('says when the search failed and tries again', async () => {
    (queryBooks as jest.Mock)
      .mockRejectedValueOnce(new Error('down'))
      .mockResolvedValue([{ id: 'b1' }]);
    const { result } = render('q=dune');
    await waitFor(() => expect(result.current.failed).toBe(true));
    expect(result.current.isLoading).toBe(false);

    act(() => result.current.retry());
    await waitFor(() => expect(result.current.books).toHaveLength(1));
    expect(result.current.failed).toBe(false);
  });

  it.each(['books', 'authors'] as const)(
    'drops the answer to an older search of %s',
    async (mode) => {
      const search = (
        mode === 'books' ? queryBooks : queryAuthors
      ) as jest.Mock;
      let answerOld: (found: unknown) => void = () => {};
      search
        .mockReset()
        .mockReturnValueOnce(new Promise((done) => (answerOld = done)))
        .mockResolvedValue([{ id: 'new' }]);
      const { result } = render(mode === 'books' ? 'q=du' : '');
      if (mode === 'authors') {
        act(() => result.current.setSearchMode('authors'));
        act(() => result.current.setQuery('du'));
      }
      act(() => result.current.setQuery('dune'));
      await waitFor(() => expect(result.current[mode]).toHaveLength(1));
      await act(async () => answerOld([{ id: 'old' }, { id: 'old2' }]));
      expect(result.current[mode]).toEqual([{ id: 'new' }]);
    }
  );

  it('ignores a failure of an older search', async () => {
    let fail: (e: Error) => void = () => {};
    (queryBooks as jest.Mock)
      .mockReset()
      .mockReturnValueOnce(new Promise((_, no) => (fail = no)))
      .mockResolvedValue([{ id: 'new' }]);
    const { result } = render('q=du');
    act(() => result.current.setQuery('dune'));
    await waitFor(() => expect(result.current.books).toHaveLength(1));
    await act(async () => fail(new Error('late')));
    expect(result.current.failed).toBe(false);
  });
});
