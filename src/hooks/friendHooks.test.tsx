import { EFriendRequestCommand } from '@gycoding/nebula';
import { act, renderHook, waitFor } from '@testing-library/react';
import React from 'react';
import { SWRConfig, useSWRConfig } from 'swr';
import { toggleActivityLike } from '@/app/actions/gy-books/activity';
import {
  answerFriendRequest,
  removeFriend,
} from '@/app/actions/gy-books/friends';
import { useGyCodingUser } from '@/contexts/GyCodingUserContext';
import { useCacheSync } from '@/hooks/cache/useCacheSync';
import { API_ROUTES } from '@/lib/apiRoutes';
import { useActivityLike } from './activities/useActivityLike';
import { useFriendsActivityFeed } from './activities/useFriendsActivityFeed';
import { useFriendRequests } from './useFriendRequests';
import { useFriends } from './useFriends';

jest.mock('@/app/actions/gy-books/friends', () => ({
  removeFriend: jest.fn(),
  answerFriendRequest: jest.fn(),
}));
jest.mock('@/app/actions/gy-books/activity', () => ({
  toggleActivityLike: jest.fn(),
}));
jest.mock('@/contexts/GyCodingUserContext', () => ({
  useGyCodingUser: jest.fn(),
}));
jest.mock('@/hooks/cache/useCacheSync', () => {
  const { createCacheSyncMock } = jest.requireActual(
    '@/test-utils/cacheSyncMock'
  );
  const cacheSync = createCacheSyncMock();
  return { useCacheSync: () => cacheSync };
});

const fetchMock = jest.fn();
const ok = (body: unknown) => ({ ok: true, json: async () => body });
let routes: Record<string, unknown>;

function wrapper({ children }: { children: React.ReactNode }) {
  return (
    <SWRConfig value={{ provider: () => new Map(), dedupingInterval: 0 }}>
      {children}
    </SWRConfig>
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  global.fetch = fetchMock;
  routes = {};
  fetchMock.mockImplementation(async (url: string) => {
    const body = routes[url];
    if (body instanceof Error)
      return {
        ok: false,
        status: 500,
        statusText: 'x',
        json: async () => ({}),
      };
    return ok(body ?? null);
  });
  (useGyCodingUser as jest.Mock).mockReturnValue({ user: null });
});

const friend = (id: string) => ({ id, username: id, picture: `${id}.png` });

describe('useFriends with the SWR cache', () => {
  it('maps the friends and removes one optimistically', async () => {
    routes[API_ROUTES.friends] = [friend('a'), friend('b')];
    const { result } = renderHook(() => useFriends(), { wrapper });
    await waitFor(() => expect(result.current.count).toBe(2));

    routes[API_ROUTES.friends] = [friend('b')];
    await act(() => result.current.handleDeleteFriend('a'));

    expect(removeFriend).toHaveBeenCalledWith('a');
    expect(useCacheSync().friendshipChanged).toHaveBeenCalledWith('a');
    await waitFor(() =>
      expect(result.current.data?.map((f) => f.id)).toEqual(['b'])
    );
  });

  it('removes from an empty cache', async () => {
    routes[API_ROUTES.friends] = new Error('down');
    const { result } = renderHook(
      () => ({ friends: useFriends(), config: useSWRConfig() }),
      { wrapper }
    );
    await act(() => result.current.friends.handleDeleteFriend('a'));
    expect(result.current.friends.count).toBe(0);
  });
});

describe('useFriendRequests', () => {
  const requests = [
    { id: 'r1', from: 'a', to: 'me' },
    { id: 'r2', from: 'b', to: 'me' },
  ];

  beforeEach(() => {
    routes[API_ROUTES.friendRequests] = requests;
    routes[API_ROUTES.profile('a')] = { ...friend('a'), isFriend: false };
    routes[API_ROUTES.profile('b')] = { ...friend('b') };
  });

  it('waits for a profile', () => {
    const { result } = renderHook(() => useFriendRequests('' as never), {
      wrapper,
    });
    expect(result.current.count).toBe(0);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('joins each request with its sender', async () => {
    const { result } = renderHook(() => useFriendRequests('me' as never), {
      wrapper,
    });
    await waitFor(() =>
      expect(result.current.friendRequestsWithUsers).toHaveLength(2)
    );
    expect(result.current.count).toBe(2);
    expect(result.current.profilesID).toEqual(['a', 'b']);
    expect(result.current.friendRequestsWithUsers?.[1].user.isFriend).toBe(
      false
    );
    expect(result.current.error).toBeNull();
  });

  it('accepts a request and refreshes the friendship', async () => {
    const { result } = renderHook(() => useFriendRequests('me' as never), {
      wrapper,
    });
    await waitFor(() => expect(result.current.count).toBe(2));
    routes[API_ROUTES.friendRequests] = [requests[1]];

    await act(() =>
      result.current.handleManageRequest('r1', EFriendRequestCommand.ACCEPT)
    );

    expect(answerFriendRequest).toHaveBeenCalledWith(
      'r1',
      EFriendRequestCommand.ACCEPT
    );
    expect(useCacheSync().friendshipChanged).toHaveBeenCalledWith('a');
    expect(result.current.isSuccessManageRequest).toBe(true);
    expect(result.current.isLoadingManageRequest('r1')).toBe(false);
    await waitFor(() => expect(result.current.count).toBe(1));
  });

  it('denies a request without touching friendships and reports errors', async () => {
    const { result } = renderHook(() => useFriendRequests('me' as never), {
      wrapper,
    });
    await waitFor(() => expect(result.current.count).toBe(2));

    await act(() =>
      result.current.handleManageRequest('r2', EFriendRequestCommand.DENY)
    );
    expect(useCacheSync().friendshipChanged).not.toHaveBeenCalled();

    (answerFriendRequest as jest.Mock).mockRejectedValue(new Error('no'));
    await act(() =>
      result.current.handleManageRequest('unknown', EFriendRequestCommand.DENY)
    );
    expect(result.current.errorManageRequest).toBe(true);
    act(() => {
      result.current.setErrorManageRequest(false);
      result.current.setIsSuccessManageRequest(false);
    });
    expect(result.current.errorManageRequest).toBe(false);
  });

  it('answers before the requests load', async () => {
    routes[API_ROUTES.friendRequests] = new Error('down');
    const { result } = renderHook(() => useFriendRequests('me' as never), {
      wrapper,
    });
    await waitFor(() => expect(result.current.error).not.toBeNull());
    await act(() =>
      result.current.handleManageRequest('r1', EFriendRequestCommand.DENY)
    );
    expect(result.current.friendRequestsWithUsers).toBeUndefined();
  });
});

describe('useActivityLike', () => {
  it('returns the new likes', async () => {
    (toggleActivityLike as jest.Mock).mockResolvedValue({ likes: ['me'] });
    const { result } = renderHook(() => useActivityLike());
    let likes: string[] | null = null;
    await act(async () => {
      likes = await result.current.toggleLike('a1', 'p1');
    });
    expect(likes).toEqual(['me']);
    expect(toggleActivityLike).toHaveBeenCalledWith({
      id: 'a1',
      profileId: 'p1',
    });
  });

  it('treats missing likes as none', async () => {
    (toggleActivityLike as jest.Mock).mockResolvedValue({});
    const { result } = renderHook(() => useActivityLike());
    await act(async () => {
      await expect(result.current.toggleLike('a1', 'p1')).resolves.toEqual([]);
    });
  });

  it.each([
    [new Error('denied'), 'denied'],
    ['nope', 'Unknown error toggling like'],
  ])('reports %p', async (failure, message) => {
    (toggleActivityLike as jest.Mock).mockRejectedValue(failure);
    const { result } = renderHook(() => useActivityLike());
    await act(async () => {
      await expect(result.current.toggleLike('a1', 'p1')).resolves.toBeNull();
    });
    expect(result.current.error).toBe(message);
    expect(result.current.isLoading).toBe(false);
  });
});

describe('useFriendsActivityFeed', () => {
  const activity = (
    id: string,
    profileId: string,
    date: string,
    message: string
  ) => ({
    id,
    profileId,
    date,
    message,
  });

  it('names the authors and pages the feed', async () => {
    (useGyCodingUser as jest.Mock).mockReturnValue({
      user: { id: 'me', username: 'yo', picture: 'yo.png' },
    });
    routes[API_ROUTES.friends] = [friend('a')];
    routes[API_ROUTES.activityFeed(0)] = {
      items: [
        activity(
          '1',
          'a',
          '2026-12-01T10:00:00Z',
          '[7] a has finished reading "Dune" by Herbert.'
        ),
        {
          ...activity('2', 'me', '2026-12-02T10:00:00Z', 'yo has a note.'),
          likes: ['a'],
        },
        activity(
          '3',
          'x',
          '2026-11-01T10:00:00Z',
          '[7] x has started reading "Dune" by Herbert.'
        ),
      ],
      hasNext: true,
    };
    routes[API_ROUTES.activityFeed(1)] = { items: [], hasNext: false };

    const { result } = renderHook(() => useFriendsActivityFeed(), { wrapper });
    await waitFor(() => expect(result.current.activities).toHaveLength(3));
    await waitFor(() =>
      expect(result.current.activities[1].username).toBe('a')
    );

    expect(result.current.activities.map((a) => a.activityId)).toEqual([
      '2',
      '1',
      '3',
    ]);
    expect(result.current.activities[0]).toMatchObject({
      username: 'yo',
      likes: ['a'],
    });
    expect(result.current.activities[2].username).toBeNull();
    expect(result.current.bookIds).toEqual(['7']);
    expect(result.current.hasNext).toBe(true);

    act(() => result.current.loadMore?.());
    await waitFor(() => expect(result.current.hasNext).toBe(false));
    act(() => result.current.loadMore?.());
    expect(
      fetchMock.mock.calls.filter(([url]) => url.startsWith('/api/activity'))
    ).toHaveLength(2);
  });

  it('reports a failed feed', async () => {
    routes[API_ROUTES.activityFeed(0)] = new Error('down');
    const { result } = renderHook(() => useFriendsActivityFeed(), { wrapper });
    await waitFor(() => expect(result.current.error).not.toBeNull());
    expect(result.current).toMatchObject({
      activities: [],
      isLoading: false,
      hasNext: false,
    });
  });
});
