import { renderHook, waitFor } from '@testing-library/react';
import { SwrTestWrapper as wrapper } from '@/test-utils/swrTestWrapper';
import { useActivityLooks } from './useActivityLooks';

const fetchMock = jest.fn();
beforeEach(() => {
  fetchMock.mockReset();
  global.fetch = fetchMock;
});

describe('useActivityLooks', () => {
  it('asks nothing without books', () => {
    const none = [{ profileId: 'ana' }];
    const { result } = renderHook(() => useActivityLooks(none), { wrapper });
    expect(result.current).toEqual({});
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('asks once for each book of each reader, 200 at a time', async () => {
    fetchMock.mockImplementation(async (_, init) => ({
      ok: true,
      json: async () =>
        Object.fromEntries(
          JSON.parse(init.body).reads.map(
            (r: { profileId: string; bookId: string }) => [
              `${r.profileId}:${r.bookId}`,
              { title: null, coverUrl: 'a.jpg' },
            ]
          )
        ),
    }));
    const activities = Array.from({ length: 202 }, (_, i) => ({
      profileId: 'ana',
      bookId: String(i % 201),
    }));
    const { result } = renderHook(() => useActivityLooks(activities), {
      wrapper,
    });
    await waitFor(() => expect(Object.keys(result.current)).toHaveLength(201));
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('stays empty when it fails', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 500 });
    const one = [{ profileId: 'ana', bookId: '1' }];
    const { result } = renderHook(() => useActivityLooks(one), { wrapper });
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    expect(result.current).toEqual({});
  });
});
