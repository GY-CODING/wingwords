import { act, renderHook } from '@testing-library/react';
import { rateBook } from '@/app/actions/gy-books/books';
import { useCacheSync } from '@/hooks/cache/useCacheSync';
import { useUser } from '@/hooks/useUser';
import { makeEdition } from '@/test-utils/builders';
import { useEditionSelection } from './useEditionSelection';

jest.mock('@/utils/logger', () => ({ logger: { error: jest.fn() } }));
jest.mock('@/app/actions/gy-books/books', () => ({ rateBook: jest.fn() }));
jest.mock('@/hooks/useUser', () => ({ useUser: jest.fn() }));
jest.mock('@/hooks/cache/useCacheSync', () => {
  const { createCacheSyncMock } = jest.requireActual(
    '@/test-utils/cacheSyncMock'
  );
  const cacheSync = createCacheSyncMock();
  return { useCacheSync: () => cacheSync };
});

const editions = [
  makeEdition({
    id: 1,
    title: 'Tapa dura',
    cached_image: { url: 'one.jpg' } as never,
  }),
  makeEdition({ id: 2, title: 'Bolsillo' }),
];
const savedBook = (userData: Record<string, unknown>) =>
  ({ id: '10', userData }) as never;

const render = (props: Record<string, unknown> = {}) =>
  renderHook(
    (p: Record<string, unknown>) =>
      useEditionSelection({
        editions,
        Book: undefined,
        defaultCoverUrl: 'default.jpg',
        defaultTitle: 'Mistborn',
        ...p,
      } as never),
    { initialProps: props }
  );

beforeEach(() => {
  jest.clearAllMocks();
  (useUser as jest.Mock).mockReturnValue({ data: { username: 'ana' } });
  (rateBook as jest.Mock).mockResolvedValue({ userData: { editionId: '2' } });
});

describe('useEditionSelection', () => {
  it('shows the defaults in preview mode without a saved book', async () => {
    const { result } = render();
    await act(() => result.current.setSelectedEdition(editions[1]));
    await act(() => result.current.setSelectedEdition(null));
    expect(result.current).toMatchObject({
      selectedEdition: null,
      displayTitle: 'Mistborn',
      displayImage: 'default.jpg',
      hasUserSelectedEdition: false,
      isPreviewMode: true,
    });
  });

  it('starts with the edition the user saved and follows changes', () => {
    const { result, rerender } = render({
      Book: savedBook({ editionId: '1', status: 'read' }),
    });
    expect(result.current).toMatchObject({
      displayTitle: 'Tapa dura',
      displayImage: 'one.jpg',
      hasUserSelectedEdition: true,
      isPreviewMode: false,
    });

    rerender({ Book: savedBook({ editionId: '99', status: 'READ' }) });
    expect(result.current.selectedEdition?.id).toBe(1);

    rerender({
      Book: savedBook({ editionId: '1', status: 'READ' }),
      editions: [...editions, makeEdition({ id: 3 })],
    });
    expect(result.current.selectedEdition?.id).toBe(1);

    rerender({ Book: savedBook({ status: 'READ' }) });
    expect(result.current.selectedEdition).toBeNull();
    rerender({ Book: savedBook({ status: 'READ' }) });
    expect(result.current.selectedEdition).toBeNull();
  });

  it('only previews an edition of a book without reading data', async () => {
    const { result } = render({ Book: { id: '10' } });
    await act(() => result.current.setSelectedEdition(editions[0]));
    expect(result.current.selectedEdition?.id).toBe(1);
    expect(rateBook).not.toHaveBeenCalled();
  });

  it('only previews an edition of a book that is not saved', async () => {
    const { result } = render({ Book: savedBook({ status: 'NOT_FINISHED' }) });
    await act(() => result.current.setSelectedEdition(editions[1]));
    expect(result.current.selectedEdition?.id).toBe(2);
    expect(rateBook).not.toHaveBeenCalled();
  });

  it('saves the edition of a saved book and syncs the caches', async () => {
    const onEditionSaved = jest.fn();
    const userData = {
      status: 'READING',
      rating: 3,
      startDate: '2026-01-01',
      endDate: '',
      progress: 0.5,
    };
    const { result } = render({ Book: savedBook(userData), onEditionSaved });

    await act(() => result.current.setSelectedEdition(editions[1]));

    expect(rateBook).toHaveBeenCalledWith(
      {
        bookId: '10',
        rating: 3,
        status: 'READING',
        startDate: '2026-01-01',
        endDate: '',
        progress: 0.5,
        editionId: '2',
      },
      { username: 'ana', previous: userData }
    );
    expect(useCacheSync().bookSaved).toHaveBeenCalledWith({
      id: '10',
      userData: { editionId: '2' },
      editions: [expect.objectContaining({ id: 2 })],
    });
    expect(onEditionSaved).toHaveBeenCalledWith(true, expect.any(String));
  });

  it('saves the default edition with empty fallbacks', async () => {
    const { result } = render({ Book: savedBook({ status: 'WANT_TO_READ' }) });
    await act(() => result.current.setSelectedEdition(null));
    expect((rateBook as jest.Mock).mock.calls[0][0]).toMatchObject({
      rating: 0,
      startDate: '',
      endDate: '',
      progress: 0,
      editionId: null,
    });
  });

  it('reports a failed save', async () => {
    (rateBook as jest.Mock).mockRejectedValue(new Error('no'));
    const onEditionSaved = jest.fn();
    const { result } = render({
      Book: savedBook({ status: 'READ' }),
      onEditionSaved,
    });
    await act(() => result.current.setSelectedEdition(editions[0]));
    expect(onEditionSaved).toHaveBeenCalledWith(false, expect.any(String));
    expect(result.current.isSaving).toBe(false);
  });

  it('works without a callback and ignores changes while saving or logged out', async () => {
    let finish!: (v: unknown) => void;
    (rateBook as jest.Mock).mockReturnValue(new Promise((r) => (finish = r)));
    const { result } = render({ Book: savedBook({ status: 'READ' }) });

    let first!: unknown;
    act(() => {
      first = result.current.setSelectedEdition(editions[0]);
    });
    await act(() => result.current.setSelectedEdition(editions[1]));
    expect(rateBook).toHaveBeenCalledTimes(1);
    await act(async () => {
      finish({ userData: {} });
      await first;
    });

    (rateBook as jest.Mock).mockRejectedValue(new Error('no'));
    await act(() => result.current.setSelectedEdition(editions[1]));

    (useUser as jest.Mock).mockReturnValue({ data: null });
    const loggedOut = render({ Book: savedBook({ status: 'READ' }) });
    await act(() => loggedOut.result.current.setSelectedEdition(editions[1]));
    expect(loggedOut.result.current.selectedEdition?.id).toBeUndefined();
  });
});
