import { act, renderHook } from '@testing-library/react';
import {
  removeFriend,
  sendFriendRequest,
} from '@/app/actions/gy-books/friends';
import { useCacheSync } from '@/hooks/cache/useCacheSync';
import { useFriends } from '@/hooks/useFriends';
import { SwrTestWrapper } from '@/test-utils/swrTestWrapper';
import { useAddFriend } from './useAddFriend';

jest.mock('@/app/actions/gy-books/friends', () => ({
  removeFriend: jest.fn(),
  sendFriendRequest: jest.fn(),
}));
jest.mock('@/hooks/useFriends', () => ({ useFriends: jest.fn() }));
jest.mock('@/hooks/cache/useCacheSync', () => {
  const { createCacheSyncMock } = jest.requireActual(
    '@/test-utils/cacheSyncMock'
  );
  const cacheSync = createCacheSyncMock();
  return { useCacheSync: () => cacheSync };
});

const render = (friends: { id: string }[] | undefined) => {
  (useFriends as jest.Mock).mockReturnValue({ data: friends });
  return renderHook(() => useAddFriend('ana'), { wrapper: SwrTestWrapper });
};

describe('useAddFriend', () => {
  beforeEach(() => jest.clearAllMocks());

  it('sends a request to someone who is not a friend', async () => {
    const { result } = render(undefined);
    expect(result.current.isFriend).toBe(false);

    await act(() => result.current.handleAddFriend());
    expect(sendFriendRequest).toHaveBeenCalledWith('ana');
    expect(result.current.isSuccess).toBe(true);

    await act(() => result.current.handleRemoveFriend());
    expect(removeFriend).not.toHaveBeenCalled();
  });

  it('reports a failed request and lets the view clear it', async () => {
    (sendFriendRequest as jest.Mock).mockRejectedValue(new Error('no'));
    const { result } = render([]);
    await act(() => result.current.handleAddFriend());
    expect(result.current).toMatchObject({ isError: true, isAdding: false });

    act(() => {
      result.current.setIsError(false);
      result.current.setIsSuccess(true);
      result.current.setIsRemoveError(true);
      result.current.setIsRemoveSuccess(true);
    });
    expect(result.current).toMatchObject({
      isError: false,
      isSuccess: true,
      isRemoveError: true,
      isRemoveSuccess: true,
    });
  });

  it('removes a friend and syncs the caches', async () => {
    const { result } = render([{ id: 'ana' }]);
    expect(result.current.isFriend).toBe(true);

    await act(() => result.current.handleAddFriend());
    expect(sendFriendRequest).not.toHaveBeenCalled();

    await act(() => result.current.handleRemoveFriend());
    expect(removeFriend).toHaveBeenCalledWith('ana');
    expect(useCacheSync().friendshipChanged).toHaveBeenCalledWith('ana');
    expect(result.current.isRemoveSuccess).toBe(true);
  });

  it('reports a failed removal and ignores double clicks', async () => {
    let fail!: (e: Error) => void;
    (removeFriend as jest.Mock).mockReturnValue(
      new Promise((_, reject) => (fail = reject))
    );
    let finishAdd!: () => void;
    (sendFriendRequest as jest.Mock).mockReturnValue(
      new Promise<void>((resolve) => (finishAdd = resolve))
    );
    const { result } = render([{ id: 'ana' }]);

    let first!: Promise<void>;
    act(() => {
      first = result.current.handleRemoveFriend();
    });
    await act(() => result.current.handleRemoveFriend());
    expect(removeFriend).toHaveBeenCalledTimes(1);
    await act(async () => {
      fail(new Error('no'));
      await first;
    });
    expect(result.current.isRemoveError).toBe(true);

    const stranger = render([]);
    let add!: Promise<void>;
    act(() => {
      add = stranger.result.current.handleAddFriend();
    });
    await act(() => stranger.result.current.handleAddFriend());
    expect(sendFriendRequest).toHaveBeenCalledTimes(1);
    await act(async () => {
      finishAdd();
      await add;
    });
  });
});
