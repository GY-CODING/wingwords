import { renderHook, waitFor } from '@testing-library/react';
import { UUID } from 'crypto';
import { fetchJson } from '@/lib/http/fetchJson';
import { makeActivity, makeProfile } from '@/test-utils/profileFixtures';
import { SwrTestWrapper } from '@/test-utils/swrTestWrapper';
import { useActivities } from './useActivities';

jest.mock('@/lib/http/fetchJson', () => ({ fetchJson: jest.fn() }));

const mockFetchJson = fetchJson as jest.Mock;
const PROFILE_ID = 'profile-1' as UUID;

describe('useActivities', () => {
  beforeEach(() => jest.clearAllMocks());

  it('reads the activity from the profile, newest first', async () => {
    mockFetchJson.mockResolvedValue(
      makeProfile({
        activity: [
          makeActivity({ id: 'old', date: '2026-01-01T00:00:00.000Z' }),
          makeActivity({
            id: 'new',
            message: '[456] Ana has started reading "Emma".',
            date: '2026-06-01T00:00:00.000Z',
            likes: null,
          }),
        ],
      })
    );

    const { result } = renderHook(() => useActivities(PROFILE_ID), {
      wrapper: SwrTestWrapper,
    });

    await waitFor(() => expect(result.current.data).toHaveLength(2));
    expect(mockFetchJson).toHaveBeenCalledWith(`/api/profiles/${PROFILE_ID}`);
    expect(result.current.data?.map((a) => a.activityId)).toEqual([
      'new',
      'old',
    ]);
    expect(result.current.data?.[0]).toMatchObject({
      bookId: '456',
      message: 'Ana has started reading "Emma".',
      likes: [],
    });
    expect(result.current.uniqueBookIds).toEqual(['456', '123']);
  });

  it('skips activities without a date', async () => {
    mockFetchJson.mockResolvedValue(
      makeProfile({ activity: [makeActivity({ date: '' })] })
    );

    const { result } = renderHook(() => useActivities(PROFILE_ID), {
      wrapper: SwrTestWrapper,
    });

    await waitFor(() => expect(result.current.data).toEqual([]));
  });

  it('leaves the book empty when the message has no tag', async () => {
    mockFetchJson.mockResolvedValue(
      makeProfile({ activity: [makeActivity({ message: 'Ana joined.' })] })
    );

    const { result } = renderHook(() => useActivities(PROFILE_ID), {
      wrapper: SwrTestWrapper,
    });

    await waitFor(() => expect(result.current.data).toHaveLength(1));
    expect(result.current.data?.[0].bookId).toBe('');
    expect(result.current.uniqueBookIds).toEqual([]);
  });
});
