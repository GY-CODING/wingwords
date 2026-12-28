import { renderHook, waitFor } from '@testing-library/react';
import { SWRConfig } from 'swr';
import { useFriends } from '@/hooks/useFriends';
import { fetchJson } from '@/lib/http/fetchJson';
import { useActivityLikers } from './useActivityLikers';

jest.mock('@/hooks/useFriends', () => ({ useFriends: jest.fn() }));
jest.mock('@/lib/http/fetchJson', () => ({ fetchJson: jest.fn() }));

const mockFetch = fetchJson as jest.Mock;

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <SWRConfig value={{ provider: () => new Map() }}>{children}</SWRConfig>
);

describe('useActivityLikers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (useFriends as jest.Mock).mockReturnValue({
      data: [{ id: 'friend', username: 'Ana' }],
      isLoading: false,
    });
  });

  it('takes friends from cache without any request', () => {
    const ids = ['friend'];
    const { result } = renderHook(() => useActivityLikers(ids), { wrapper });
    expect(result.current.likers[0].user?.username).toBe('Ana');
    expect(result.current.isLoading).toBe(false);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it('requests only who is not a friend, and keeps the order of the likes', async () => {
    mockFetch.mockImplementation((url: string) =>
      url.endsWith('/stranger')
        ? Promise.resolve({ id: 'stranger', username: 'Leo' })
        : Promise.reject(new Error('404'))
    );
    const ids = ['stranger', 'friend', 'deleted'];
    const { result } = renderHook(() => useActivityLikers(ids), { wrapper });
    await waitFor(() =>
      expect(result.current.likers.map((l) => l.user?.username)).toEqual([
        'Leo',
        'Ana',
        undefined,
      ])
    );
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });
});

describe('useActivityLikers before friends load', () => {
  it('waits for the friends list', () => {
    jest.clearAllMocks();
    (useFriends as jest.Mock).mockReturnValue({
      data: undefined,
      isLoading: true,
    });
    const ids = ['someone'];
    const { result } = renderHook(() => useActivityLikers(ids), { wrapper });
    expect(result.current).toEqual({
      likers: [{ id: 'someone', user: null }],
      isLoading: true,
    });
    expect(mockFetch).not.toHaveBeenCalled();
  });
});
