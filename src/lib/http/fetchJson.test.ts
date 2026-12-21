/**
 * @jest-environment node
 */
import { fetchJson, HttpError } from './fetchJson';

const respond = (body: unknown, init: ResponseInit = {}) =>
  Promise.resolve(new Response(JSON.stringify(body), init));

describe('fetchJson', () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock;
  });

  it('returns the parsed body of a successful response', async () => {
    fetchMock.mockReturnValue(respond({ ok: true }));
    await expect(fetchJson('/api/x')).resolves.toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledWith('/api/x', {
      credentials: 'same-origin',
    });
  });

  it('throws an HttpError with the code and message of the API', async () => {
    fetchMock.mockReturnValue(
      respond({ code: 'NOT_FOUND', message: 'No book' }, { status: 404 })
    );
    const error = await fetchJson('/api/x').catch((e) => e);
    expect(error).toBeInstanceOf(HttpError);
    expect(error).toMatchObject({
      name: 'HttpError',
      status: 404,
      code: 'NOT_FOUND',
      message: 'No book',
    });
  });

  it('falls back to the status text when the body is not JSON', async () => {
    fetchMock.mockResolvedValue(
      new Response('<html>', { status: 502, statusText: 'Bad Gateway' })
    );
    await expect(fetchJson('/api/x')).rejects.toMatchObject({
      status: 502,
      code: 'HTTP_ERROR',
      message: 'Bad Gateway',
    });
  });
});
