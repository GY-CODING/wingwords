/**
 * @jest-environment node
 */
import { EApiErrorOwner } from '@gycoding/nebula';
import { getSessionIdentity, requireSessionIdentity } from '../auth/session';
import { ApiError, EApiErrorCode } from './ApiError';
import { EAuthMode, gyAccountsClient, gyBooksClient } from './gyBooksClient';

jest.mock('../auth/session', () => ({
  getSessionIdentity: jest.fn(),
  requireSessionIdentity: jest.fn(),
}));

const mockGetSession = getSessionIdentity as jest.Mock;
const mockRequireSession = requireSessionIdentity as jest.Mock;
const identity = { userId: 'auth0|1', idToken: 'id-token' };

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status });

describe('gyBooksClient', () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.GY_API = '"https://api.test/"';
    global.fetch = fetchMock;
    mockRequireSession.mockResolvedValue(identity);
    mockGetSession.mockResolvedValue(identity);
  });

  it('builds the URL under /books with query params and the bearer token', async () => {
    fetchMock.mockResolvedValue(jsonResponse([{ id: 'a' }]));

    const data = await gyBooksClient.get<{ id: string }[]>('/profiles', {
      query: { query: 'toxyc', page: undefined },
    });

    expect(data).toEqual([{ id: 'a' }]);
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.test/books/profiles?query=toxyc');
    expect(init.headers).toEqual({ Authorization: 'Bearer id-token' });
    expect(init.cache).toBe('no-store');
  });

  it('deletes the account under /accounts with the bearer token', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await gyAccountsClient.delete('/user');

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.test/accounts/user');
    expect(init.method).toBe('DELETE');
    expect(init.headers).toEqual({ Authorization: 'Bearer id-token' });
  });

  it('serializes the body as JSON', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    const result = await gyBooksClient.patch('/profiles/biography', {
      body: { biography: 'hi' },
    });

    expect(result).toBeUndefined();
    const [, init] = fetchMock.mock.calls[0];
    expect(init.body).toBe('{"biography":"hi"}');
    expect(init.headers['Content-Type']).toBe('application/json');
  });

  it('skips the token when auth is optional and there is no session', async () => {
    mockGetSession.mockResolvedValue(null);
    fetchMock.mockResolvedValue(jsonResponse({}));

    await gyBooksClient.get('/1/list', { auth: EAuthMode.OPTIONAL });

    expect(fetchMock.mock.calls[0][1].headers).toEqual({});
  });

  it('fails before calling the API when a required session is missing', async () => {
    mockRequireSession.mockRejectedValue(ApiError.unauthorized());

    await expect(gyBooksClient.get('/friends')).rejects.toMatchObject({
      status: 401,
      code: EApiErrorCode.UNAUTHORIZED,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('keeps the back error code', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(
        {
          code: 'HALL_OF_FAME_LIMIT_REACHED',
          message: 'Limit reached',
          status: 400,
          owner: EApiErrorOwner.GYCODING,
        },
        400
      )
    );

    await expect(
      gyBooksClient.patch('/profiles/halloffame/book', {
        body: { bookId: '1' },
      })
    ).rejects.toMatchObject({
      status: 400,
      code: 'HALL_OF_FAME_LIMIT_REACHED',
      message: 'Limit reached',
    });
  });

  it('maps a timeout to a 504 ApiError', async () => {
    fetchMock.mockRejectedValue(
      new DOMException('The operation timed out', 'TimeoutError')
    );

    await expect(gyBooksClient.get('/friends')).rejects.toMatchObject({
      status: 504,
      code: EApiErrorCode.TIMEOUT,
    });
  });
});
