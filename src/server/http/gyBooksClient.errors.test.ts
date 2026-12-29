/**
 * @jest-environment node
 */
import { getSessionIdentity, requireSessionIdentity } from '../auth/session';
import { EApiErrorOwner } from '@gycoding/nebula';
import { ApiError, EApiErrorCode, isApiErrorResponse } from './ApiError';
import { EAuthMode, gyBooksClient } from './gyBooksClient';

jest.mock('../auth/session', () => ({
  getSessionIdentity: jest.fn(),
  requireSessionIdentity: jest.fn(),
}));

const identity = { userId: 'auth0|1', idToken: 'id-token' };
const fetchMock = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  process.env.GY_API = 'https://api.test';
  delete process.env.GY_API_TIMEOUT_MS;
  global.fetch = fetchMock;
  (requireSessionIdentity as jest.Mock).mockResolvedValue(identity);
  (getSessionIdentity as jest.Mock).mockResolvedValue(identity);
});

describe('gyBooksClient requests', () => {
  it('sends no token in public mode', async () => {
    fetchMock.mockResolvedValue(new Response('{}'));
    await gyBooksClient.get('/1/public', { auth: EAuthMode.NONE });
    expect(fetchMock.mock.calls[0][1].headers).toEqual({});
    expect(getSessionIdentity).not.toHaveBeenCalled();
  });

  it('uses POST and DELETE', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));
    await gyBooksClient.post('/friends/request', { body: { to: 'x' } });
    await gyBooksClient.delete('/friends/x');
    expect(fetchMock.mock.calls.map(([, init]) => init.method)).toEqual([
      'POST',
      'DELETE',
    ]);
    expect(fetchMock.mock.calls[1][1].body).toBeUndefined();
  });

  it('returns a plain-text body as text', async () => {
    fetchMock.mockResolvedValue(new Response('pong'));
    await expect(gyBooksClient.get('/ping')).resolves.toBe('pong');
  });
});

describe('gyBooksClient errors', () => {
  it('maps a 404 without an error body to NOT_FOUND', async () => {
    fetchMock.mockResolvedValue(
      new Response('', { status: 404, statusText: 'Not Found' })
    );
    await expect(gyBooksClient.get('/x')).rejects.toMatchObject({
      status: 404,
      code: EApiErrorCode.NOT_FOUND,
      message: 'Not Found',
    });
  });

  it('keeps a plain-text upstream message', async () => {
    fetchMock.mockResolvedValue(new Response('Bad gateway', { status: 502 }));
    await expect(gyBooksClient.get('/x')).rejects.toMatchObject({
      status: 502,
      code: EApiErrorCode.UPSTREAM_ERROR,
      message: 'Bad gateway',
    });
  });

  it('maps a failed connection to a 503', async () => {
    fetchMock.mockRejectedValue(new TypeError('fetch failed'));
    await expect(gyBooksClient.get('/x')).rejects.toMatchObject({
      status: 503,
      code: EApiErrorCode.NETWORK_ERROR,
    });
  });

  it('names the configured timeout', async () => {
    process.env.GY_API_TIMEOUT_MS = '1500';
    fetchMock.mockRejectedValue(new DOMException('slow', 'TimeoutError'));
    await expect(gyBooksClient.get('/x')).rejects.toMatchObject({
      status: 504,
      message: expect.stringContaining('1500ms'),
    });
  });
});

describe('gyBooksClient.getPage', () => {
  it('reads hasNext from the header', async () => {
    fetchMock.mockResolvedValue(
      new Response('[{"id":"a"}]', { headers: { 'x-has-next': 'false' } })
    );
    const page = await gyBooksClient.getPage('/activity', { page: 0, size: 1 });
    expect(page).toEqual({ items: [{ id: 'a' }], hasNext: false });
    expect(fetchMock.mock.calls[0][0]).toBe(
      'https://api.test/books/activity?page=0&size=1'
    );
  });

  it('guesses hasNext from a full page without the header', async () => {
    fetchMock.mockResolvedValue(new Response('[{"id":"a"},{"id":"b"}]'));
    const page = await gyBooksClient.getPage('/activity', { page: 1, size: 2 });
    expect(page.hasNext).toBe(true);
  });

  it('treats an empty body as an empty last page', async () => {
    fetchMock.mockResolvedValue(new Response(''));
    await expect(
      gyBooksClient.getPage('/activity', { page: 0, size: 10 })
    ).resolves.toEqual({ items: [], hasNext: false });
  });
});

describe('ApiError helpers', () => {
  it('recognises error bodies only when code and message are strings', () => {
    expect(isApiErrorResponse(null)).toBe(false);
    expect(isApiErrorResponse('x')).toBe(false);
    expect(isApiErrorResponse({ code: 'A' })).toBe(false);
    expect(isApiErrorResponse({ code: 'A', message: 'm' })).toBe(true);
  });

  it('defaults the owner to GYCODING in the response body', () => {
    const body = new ApiError({
      status: 400,
      code: 'X',
      message: 'm',
    }).toResponseBody();
    expect(body).toEqual({
      code: 'X',
      message: 'm',
      status: 400,
      owner: EApiErrorOwner.GYCODING,
    });
  });

  it('keeps the owner of an upstream error', () => {
    const error = new ApiError({
      status: 401,
      code: 'X',
      message: 'm',
      owner: EApiErrorOwner.API_GATEWAY,
    });
    expect(error.toResponseBody().owner).toBe(EApiErrorOwner.API_GATEWAY);
  });
});
