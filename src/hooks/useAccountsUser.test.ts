import { renderHook, waitFor } from '@testing-library/react';
import { EListVisibility } from '@gycoding/nebula';
import { fetchJson } from '@/lib/http/fetchJson';
import { makeProfile } from '@/test-utils/profileFixtures';
import { SwrTestWrapper } from '@/test-utils/swrTestWrapper';
import { useAccountsUser } from './useAccountsUser';

jest.mock('@/lib/http/fetchJson', () => ({ fetchJson: jest.fn() }));

const mockFetchJson = fetchJson as jest.Mock;

describe('useAccountsUser', () => {
  beforeEach(() => jest.clearAllMocks());

  it('loads the profile and its public lists in one request', async () => {
    mockFetchJson.mockResolvedValue(makeProfile());

    const { result } = renderHook(() => useAccountsUser('profile-1'), {
      wrapper: SwrTestWrapper,
    });

    await waitFor(() => expect(result.current.data).not.toBeNull());
    expect(mockFetchJson).toHaveBeenCalledTimes(1);
    expect(mockFetchJson).toHaveBeenCalledWith('/api/profiles/profile-1');
    expect(result.current.data).toMatchObject({
      username: 'ana',
      isFriend: true,
    });
    expect(result.current.lists).toEqual([
      {
        id: 'list-1',
        name: 'Dune saga',
        description: undefined,
        visibility: EListVisibility.PUBLIC,
        order: 0,
        books: [{ id: '123', order: 0 }],
      },
    ]);
  });

  it('does not request anything without an id', () => {
    const { result } = renderHook(() => useAccountsUser(''), {
      wrapper: SwrTestWrapper,
    });

    expect(mockFetchJson).not.toHaveBeenCalled();
    expect(result.current.data).toBeNull();
    expect(result.current.lists).toEqual([]);
  });
});
