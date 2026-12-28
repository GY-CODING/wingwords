import { renderHook } from '@testing-library/react';
import { EBookStatus } from '@gycoding/nebula';
import { useGyCodingUser } from '@/contexts/GyCodingUserContext';
import { useHardcoverBatch } from '@/hooks/books/useHardcoverBatch';
import useLibrary from '@/hooks/books/useLibrary';
import { makeBook } from '@/test-utils/builders';
import { DEFAULT_COVER_IMAGE } from '@/utils/constants/constants';
import { useListItems } from './useListItems';

jest.mock('@/contexts/GyCodingUserContext', () => ({
  useGyCodingUser: jest.fn(),
}));
jest.mock('@/hooks/books/useLibrary', () => ({
  __esModule: true,
  default: jest.fn(),
}));
jest.mock('@/hooks/books/useHardcoverBatch', () => ({
  useHardcoverBatch: jest.fn(),
}));

const list = (ids: string[]) =>
  ({
    id: 'l1',
    name: 'Cosmere',
    books: ids.map((id, order) => ({ id, order })),
  }) as never;

const setup = (
  library: unknown[] | undefined,
  hardcover: unknown[] | undefined,
  user: { id: string } | null = { id: 'me' }
) => {
  (useGyCodingUser as jest.Mock).mockReturnValue({ user });
  (useLibrary as jest.Mock).mockReturnValue({ data: library });
  (useHardcoverBatch as jest.Mock).mockReturnValue({ data: hardcover });
};

describe('useListItems', () => {
  it('takes library books first and asks Hardcover only for the rest', () => {
    setup(
      [
        makeBook({
          id: '1',
          title: 'Mistborn',
          series: [{ name: 'Era 1' }] as never,
          userData: { status: EBookStatus.READ } as never,
        }),
        makeBook({
          id: '2',
          title: 'Elantris',
          author: undefined,
          series: [],
          userData: { status: EBookStatus.RATE } as never,
        }),
        makeBook({ id: '6', title: 'Sin estado', userData: undefined }),
        makeBook({ id: '9', title: 'Fuera' }),
      ],
      [
        makeBook({ id: '1', title: 'Duplicado' }),
        makeBook({ id: '3', title: 'Warbreaker', series: undefined }),
      ]
    );
    const { result } = renderHook(() =>
      useListItems(list(['1', '2', '3', '4', '6']))
    );

    expect(useHardcoverBatch).toHaveBeenLastCalledWith(['3', '4']);
    expect(useLibrary).toHaveBeenCalledWith('me');
    const items = result.current.itemMap;
    expect(items.get('1')).toMatchObject({
      title: 'Mistborn',
      seriesName: 'Era 1',
      status: EBookStatus.READ,
      isEnriching: false,
    });
    expect(items.get('2')).toMatchObject({ authorName: '', seriesName: null });
    expect(items.get('3')).toMatchObject({ title: 'Warbreaker', status: null });
    expect(items.get('4')).toMatchObject({
      title: '',
      coverUrl: DEFAULT_COVER_IMAGE,
      isEnriching: true,
    });
    expect(result.current.libraryBookIds).toEqual(
      new Set(['1', '2', '6', '9'])
    );
    expect(result.current).toMatchObject({ readCount: 2, readPercent: 40 });
  });

  it('uses the title and cover saved in the list while loading', () => {
    setup(undefined, undefined, null);
    const withSaved = {
      id: 'l1',
      books: [{ id: '5', order: 0, title: 'Guardado', coverUrl: 'c.jpg' }],
    } as never;
    const { result } = renderHook(() => useListItems(withSaved));

    expect(useLibrary).toHaveBeenLastCalledWith(undefined);
    expect(result.current.itemMap.get('5')).toMatchObject({
      title: 'Guardado',
      coverUrl: 'c.jpg',
    });
    expect(result.current).toMatchObject({ readCount: 0, readPercent: 0 });
  });

  it('handles no list and an empty list', () => {
    setup([], []);
    const none = renderHook(() => useListItems(null));
    expect(none.result.current.itemMap.size).toBe(0);
    expect(useHardcoverBatch).toHaveBeenLastCalledWith(null);

    const empty = renderHook(() => useListItems(list([])));
    expect(empty.result.current.readPercent).toBe(0);
  });
});
