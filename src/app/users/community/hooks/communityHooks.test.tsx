import { act, renderHook, waitFor } from '@testing-library/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { sendFriendRequest } from '@/app/actions/gy-books/friends';
import { fetchJson } from '@/lib/http/fetchJson';
import { SwrTestWrapper } from '@/test-utils/swrTestWrapper';
import { useUserSearch } from './useUserSearch';
import { useUsersTab } from './useUsersTab';

jest.mock('next/navigation', () => ({
  useSearchParams: jest.fn(),
  useRouter: jest.fn(),
}));
jest.mock('@/app/actions/gy-books/friends', () => ({
  sendFriendRequest: jest.fn(),
}));
jest.mock('@/lib/http/fetchJson', () => ({ fetchJson: jest.fn() }));
jest.mock('@/hooks/useDebounce', () => ({ useDebounce: (v: unknown) => v }));

describe('useUsersTab', () => {
  const replace = jest.fn();
  let params: URLSearchParams;

  beforeEach(() => {
    replace.mockClear();
    (useRouter as jest.Mock).mockReturnValue({ replace });
    (useSearchParams as jest.Mock).mockImplementation(() => params);
  });

  it('starts on the tab in the URL and writes changes back', () => {
    params = new URLSearchParams('tab=1&q=ana');
    const { result } = renderHook(() => useUsersTab());
    expect(result.current.tab).toBe(1);
    expect(replace).not.toHaveBeenCalled();

    act(() => result.current.setTab(2));
    expect(replace).toHaveBeenLastCalledWith('/users/community?tab=2&q=ana', {
      scroll: false,
    });

    act(() => result.current.setTab(0));
    expect(replace).toHaveBeenLastCalledWith('/users/community?q=ana', {
      scroll: false,
    });
  });

  it('does not rewrite a URL that already shows the tab', () => {
    params = new URLSearchParams('');
    const { result } = renderHook(() => useUsersTab());
    expect(result.current.tab).toBe(0);
    params = new URLSearchParams('tab=3');
    act(() => result.current.setTab(3));
    expect(replace).not.toHaveBeenCalled();

    params = new URLSearchParams('');
    act(() => result.current.setTab(2));
    expect(replace).toHaveBeenLastCalledWith('/users/community?tab=2', {
      scroll: false,
    });
  });
});

describe('useUserSearch', () => {
  const profile = (id: string, isFriend?: boolean) => ({
    id,
    username: id,
    profilePicture: '',
    isFriend,
  });

  beforeEach(() => {
    jest.clearAllMocks();
    (fetchJson as jest.Mock).mockResolvedValue([
      profile('me'),
      profile('ana', true),
      profile('leo'),
      profile('eva'),
    ]);
  });

  it('finds users, hides me and marks friends', async () => {
    const { result } = renderHook(
      () => useUserSearch('me', [{ id: 'leo' } as never]),
      { wrapper: SwrTestWrapper }
    );
    expect(result.current.users).toEqual([]);

    act(() => result.current.setSearch('  a  '));
    await waitFor(() => expect(result.current.users).toHaveLength(3));
    expect(fetchJson).toHaveBeenCalledWith('/api/profiles?query=a');
    expect(result.current.users.map((u) => [u.id, u.isFriend])).toEqual([
      ['ana', true],
      ['leo', true],
      ['eva', false],
    ]);
  });

  it('shows a sent request as a friend, and reports failures', async () => {
    (sendFriendRequest as jest.Mock).mockResolvedValueOnce(undefined);
    const { result } = renderHook(() => useUserSearch(), {
      wrapper: SwrTestWrapper,
    });
    act(() => result.current.setSearch('e'));
    await waitFor(() => expect(result.current.users).toHaveLength(4));

    await act(() => result.current.handleAddFriend('eva'));
    expect(result.current.successMessage).toBe(true);
    expect(
      result.current.users.find((u) => String(u.id) === 'eva')?.isFriend
    ).toBe(true);

    (sendFriendRequest as jest.Mock).mockRejectedValueOnce(new Error('no'));
    await act(() => result.current.handleAddFriend('leo'));
    expect(result.current.errorMessage).toBe(true);
    expect(result.current.isAddingFriend).toBe(false);
  });
});
