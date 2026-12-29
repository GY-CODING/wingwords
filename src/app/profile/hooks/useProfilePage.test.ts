import { act, renderHook } from '@testing-library/react';
import { useSearchParams } from 'next/navigation';
import useLibrary from '@/hooks/books/useLibrary';
import { makeBook } from '@/test-utils/builders';
import { useProfilePage } from './useProfilePage';

jest.mock('next/navigation', () => ({
  useSearchParams: jest.fn(),
  useRouter: () => ({ replace: jest.fn() }),
}));
jest.mock('@/hooks/books/useLibrary', () => ({
  __esModule: true,
  default: jest.fn(),
}));
jest.mock('@/hooks/useTranslation', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const books = [
  makeBook({ id: '1', title: 'B', author: { name: 'Ana' } as never }),
  makeBook({ id: '2', title: 'A', author: { name: 'Leo' } as never }),
];

const render = (query: string, library: object) => {
  (useSearchParams as jest.Mock).mockReturnValue(new URLSearchParams(query));
  (useLibrary as jest.Mock).mockReturnValue(library);
  return renderHook(() =>
    useProfilePage({ userId: 'me', basePath: '/profile' })
  );
};

describe('useProfilePage', () => {
  it('filters and sorts the library from the URL', () => {
    const { result } = render('view=list&tab=1&author=Leo', {
      data: books,
      isLoading: false,
      isDone: true,
    });
    expect(result.current).toMatchObject({
      view: 'list',
      tab: 1,
      hasMore: false,
      booksLoading: false,
    });
    expect(result.current.filteredBooks.map((b) => b.id)).toEqual(['2']);
    expect(result.current.filterOptions.authorOptions).toEqual(['Ana', 'Leo']);

    act(() => result.current.onViewChange('calendar'));
    act(() => result.current.onTabChange(3));
    expect(result.current.view).toBe('calendar');
    expect(window.location.search).toBe('?tab=3');
  });

  it('ignores an unknown view and waits for the library', () => {
    const { result } = render('view=poster', {
      isLoading: true,
      isDone: false,
    });
    expect(result.current).toMatchObject({
      view: 'grid',
      books: [],
      hasMore: true,
    });
  });
});
