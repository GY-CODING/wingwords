/**
 * @jest-environment node
 */
import { auth0 } from './lib/auth0';
import { logger } from '@/utils/logger';
import { config, middleware } from './middleware';

jest.mock('./lib/auth0', () => ({
  auth0: { middleware: jest.fn(), getSession: jest.fn() },
}));
jest.mock('@/utils/logger', () => ({
  logger: { debug: jest.fn(), warn: jest.fn(), error: jest.fn() },
}));

const passThrough = { passed: true };
const request = (path: string) => new Request(`https://ww.test${path}`);
const redirectTarget = (response: Response) =>
  new URL(response.headers.get('location') ?? '');

beforeEach(() => {
  jest.clearAllMocks();
  (auth0.middleware as jest.Mock).mockResolvedValue(passThrough);
});

describe('middleware', () => {
  it('hands Auth0 routes to Auth0', async () => {
    await expect(middleware(request('/auth/login'))).resolves.toBe(passThrough);
    expect(logger.debug).toHaveBeenCalledWith('Auth0 Route', {
      pathname: '/auth/login',
    });
    expect(auth0.getSession).not.toHaveBeenCalled();
  });

  it('lets public pages through without checking the session', async () => {
    await expect(middleware(request('/books/1'))).resolves.toBe(passThrough);
    expect(auth0.getSession).not.toHaveBeenCalled();
  });

  it('does not log static files or API routes', async () => {
    await middleware(request('/logo.png'));
    await middleware(request('/api/me'));
    expect(logger.debug).not.toHaveBeenCalled();
  });

  it('lets a logged-in user into a protected page', async () => {
    (auth0.getSession as jest.Mock).mockResolvedValue({ user: { sub: 'u1' } });
    await expect(middleware(request('/users/p1'))).resolves.toBe(passThrough);
    expect(logger.debug).toHaveBeenCalledWith('User authenticated', {
      pathname: '/users/p1',
      userId: 'u1',
    });
  });

  it.each([null, {}])(
    'sends a visitor without a session (%p) to the login',
    async (session) => {
      (auth0.getSession as jest.Mock).mockResolvedValue(session);
      const response = (await middleware(request('/profile'))) as Response;
      const target = redirectTarget(response);
      expect(target.pathname).toBe('/auth/login');
      expect(target.searchParams.get('returnTo')).toBe(
        'https://ww.test/profile'
      );
    }
  );

  it('sends to the login when the session cannot be read', async () => {
    (auth0.getSession as jest.Mock).mockRejectedValue(new Error('jwt'));
    const response = (await middleware(request('/lists/l1'))) as Response;
    expect(redirectTarget(response).pathname).toBe('/auth/login');
    expect(logger.error).toHaveBeenCalled();
  });

  it('does not protect pages that only share a prefix', async () => {
    await middleware(request('/listsfoo'));
    expect(auth0.getSession).not.toHaveBeenCalled();
  });

  it('skips Next assets in the matcher', () => {
    expect(config.matcher[0]).toContain('_next/static');
  });
});
