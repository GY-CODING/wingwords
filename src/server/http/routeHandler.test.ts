/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server';
import { logger } from '@/utils/logger';
import { ApiError } from './ApiError';
import {
  createGetHandler,
  readIntParam,
  toErrorResponse,
} from './routeHandler';

jest.mock('@/utils/logger', () => ({ logger: { error: jest.fn() } }));

const request = (path = '/api/things?page=2') =>
  new NextRequest(`http://localhost${path}`);

describe('createGetHandler', () => {
  beforeEach(() => jest.clearAllMocks());

  it('passes the params and search params to the loader', async () => {
    const load = jest.fn().mockResolvedValue({ id: 'x' });
    const response = await createGetHandler(load)(request(), {
      params: Promise.resolve({ id: '7' }),
    });
    expect(load).toHaveBeenCalledWith({
      params: { id: '7' },
      searchParams: expect.any(URLSearchParams),
    });
    expect(load.mock.calls[0][0].searchParams.get('page')).toBe('2');
    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({ id: 'x' });
  });

  it('answers null when the loader returns nothing', async () => {
    const response = await createGetHandler(async () => undefined)(request(), {
      params: Promise.resolve({}),
    });
    await expect(response.json()).resolves.toBeNull();
  });

  it('turns a client error into its response without logging', async () => {
    const response = await createGetHandler(async () => {
      throw ApiError.unauthorized();
    })(request(), { params: Promise.resolve({}) });
    expect(response.status).toBe(401);
    expect(logger.error).not.toHaveBeenCalled();
  });
});

describe('toErrorResponse', () => {
  beforeEach(() => jest.clearAllMocks());

  it('hides unexpected errors behind a 500 and logs them', async () => {
    const response = toErrorResponse(new Error('db password'), '/api/x');
    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toMatchObject({
      code: 'SERVER_ERROR',
      message: 'Unexpected error',
    });
    expect(logger.error).toHaveBeenCalledWith(
      'Route failed',
      expect.objectContaining({
        route: '/api/x',
        status: 500,
        additionalData: { error: 'db password' },
      })
    );
  });

  it('logs non Error values as strings', () => {
    toErrorResponse('boom', '/api/x');
    expect(logger.error).toHaveBeenCalledWith(
      'Route failed',
      expect.objectContaining({ additionalData: { error: 'boom' } })
    );
  });
});

describe('readIntParam', () => {
  const params = (query: string) => new URLSearchParams(query);

  it.each([
    ['a valid number', 'page=3', 3],
    ['zero', 'page=0', 0],
    ['a missing param', '', 9],
  ])('reads %s', (_label, query, expected) => {
    expect(readIntParam(params(query), 'page', 9)).toBe(expected);
  });

  it.each(['page=-1', 'page=1.5', 'page=abc'])('rejects %s', (query) => {
    expect(() => readIntParam(params(query), 'page', 0)).toThrow(
      '"page" must be a non-negative integer'
    );
  });
});
