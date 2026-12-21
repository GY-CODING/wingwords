/**
 * @jest-environment node
 */
import { auth0 } from '@/lib/auth0';
import { getSessionIdentity, requireSessionIdentity } from './session';

jest.mock('@/lib/auth0', () => ({ auth0: { getSession: jest.fn() } }));

const getSession = auth0.getSession as jest.Mock;

describe('session identity', () => {
  beforeEach(() => jest.clearAllMocks());

  it('returns the subject and the id token', async () => {
    getSession.mockResolvedValue({
      user: { sub: 'auth0|1' },
      tokenSet: { idToken: 'tok' },
    });
    await expect(getSessionIdentity()).resolves.toEqual({
      userId: 'auth0|1',
      idToken: 'tok',
    });
  });

  it.each([
    ['no session', null],
    ['no user', { tokenSet: { idToken: 'tok' } }],
    ['no token', { user: { sub: 'auth0|1' } }],
  ])('returns null with %s', async (_label, session) => {
    getSession.mockResolvedValue(session);
    await expect(getSessionIdentity()).resolves.toBeNull();
  });

  it('requireSessionIdentity throws 401 without a session', async () => {
    getSession.mockResolvedValue(null);
    await expect(requireSessionIdentity()).rejects.toMatchObject({
      status: 401,
      code: 'UNAUTHORIZED',
    });
  });

  it('requireSessionIdentity returns the identity', async () => {
    getSession.mockResolvedValue({
      user: { sub: 'u' },
      tokenSet: { idToken: 't' },
    });
    await expect(requireSessionIdentity()).resolves.toEqual({
      userId: 'u',
      idToken: 't',
    });
  });
});
