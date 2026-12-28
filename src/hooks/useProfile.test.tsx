import { act, renderHook, waitFor } from '@testing-library/react';
import React from 'react';
import { SWRConfig, useSWRConfig } from 'swr';
import { API_ROUTES } from '@/lib/apiRoutes';
import { useProfile, useProfileCache } from './useProfile';

const fetchMock = jest.fn();

function wrapperWith(cache: Map<string, unknown>) {
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <SWRConfig
        value={{ provider: () => cache as never, dedupingInterval: 0 }}
      >
        {children}
      </SWRConfig>
    );
  };
}

beforeEach(() => {
  global.fetch = fetchMock;
  fetchMock.mockResolvedValue({
    ok: true,
    json: async () => ({ id: 'p1', username: 'ana' }),
  });
});

describe('useProfile', () => {
  it('does nothing without an id', () => {
    const { result } = renderHook(() => useProfile(null), {
      wrapper: wrapperWith(new Map()),
    });
    expect(result.current).toEqual({
      profile: null,
      isLoading: false,
      error: null,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('loads the profile and patches it through the cache', async () => {
    const { result } = renderHook(
      () => ({
        profile: useProfile('p1'),
        cache: useProfileCache(),
        config: useSWRConfig(),
      }),
      { wrapper: wrapperWith(new Map()) }
    );
    await waitFor(() =>
      expect(result.current.profile.profile?.username).toBe('ana')
    );
    expect(fetchMock.mock.calls[0][0]).toBe(API_ROUTES.profile('p1'));

    await act(async () => {
      await result.current.cache.update('p1', (p) => ({
        ...p,
        username: 'eva',
      }));
    });
    expect(result.current.profile.profile?.username).toBe('eva');

    await act(async () => {
      await result.current.cache.update('missing', (p) => p);
      await result.current.cache.revalidate('p1');
    });
    expect(result.current.profile.profile?.username).toBe('ana');
  });
});
