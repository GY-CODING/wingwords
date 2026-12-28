import { renderHook, waitFor } from '@testing-library/react';
import React from 'react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { fetchJson, HttpError } from '@/lib/http/fetchJson';
import userReducer from '@/store/userSlice';
import { makeProfile } from '@/test-utils/profileFixtures';
import { SwrTestWrapper } from '@/test-utils/swrTestWrapper';
import { fetchSessionUser, useUser } from './useUser';

jest.mock('@/lib/http/fetchJson', () => ({
  ...jest.requireActual('@/lib/http/fetchJson'),
  fetchJson: jest.fn(),
}));

const mockFetchJson = fetchJson as jest.Mock;

function createWrapper() {
  const store = configureStore({ reducer: { user: userReducer } });
  return function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <Provider store={store}>
        <SwrTestWrapper>{children}</SwrTestWrapper>
      </Provider>
    );
  };
}

describe('fetchSessionUser', () => {
  beforeEach(() => jest.clearAllMocks());

  it('maps the own profile to the session user', async () => {
    mockFetchJson.mockResolvedValue(makeProfile());

    await expect(fetchSessionUser('/api/me')).resolves.toEqual({
      id: 'profile-1',
      username: 'ana',
      picture: 'https://img.test/ana.png',
      phoneNumber: '+34 600000000',
      biography: 'Reader',
    });
  });

  it('returns null when there is no session', async () => {
    mockFetchJson.mockRejectedValue(new HttpError(401, 'UNAUTHORIZED', 'no'));

    await expect(fetchSessionUser('/api/me')).resolves.toBeNull();
  });

  it('rethrows any other error', async () => {
    mockFetchJson.mockRejectedValue(
      new HttpError(503, 'NETWORK_ERROR', 'down')
    );

    await expect(fetchSessionUser('/api/me')).rejects.toThrow('down');
  });
});

describe('useUser', () => {
  it('loads the user from /api/me', async () => {
    mockFetchJson.mockResolvedValue(makeProfile());

    const { result } = renderHook(() => useUser(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.data?.username).toBe('ana'));
    expect(mockFetchJson).toHaveBeenCalledWith('/api/me');
  });

  it('returns the error when the profile cannot be read', async () => {
    mockFetchJson.mockRejectedValue(
      new HttpError(503, 'NETWORK_ERROR', 'down')
    );

    const { result } = renderHook(() => useUser(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => expect(result.current.error?.message).toBe('down'));
    expect(result.current.data).toBeNull();
  });
});
