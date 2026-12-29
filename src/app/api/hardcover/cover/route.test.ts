/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server';
import { GET } from './route';

const COVER = 'https://assets.hardcover.app/edition/1/cover.jpg';
const call = (url?: string) =>
  GET(
    new NextRequest(
      `http://localhost/api/hardcover/cover${url ? `?url=${encodeURIComponent(url)}` : ''}`
    )
  );

const upstream = (body: BodyInit, init: ResponseInit) =>
  jest.spyOn(global, 'fetch').mockResolvedValue(new Response(body, init));

describe('GET /api/hardcover/cover', () => {
  afterEach(() => jest.restoreAllMocks());

  it('rejects a missing or foreign url without fetching', async () => {
    const spy = jest.spyOn(global, 'fetch');
    expect((await call()).status).toBe(400);
    expect((await call('https://evil.example.com/x.jpg')).status).toBe(400);
    expect(spy).not.toHaveBeenCalled();
  });

  it('streams the image back with a long cache', async () => {
    upstream(new Uint8Array([1, 2, 3]), {
      headers: { 'content-type': 'image/jpeg' },
    });
    const res = await call(COVER);
    expect(res.status).toBe(200);
    expect(res.headers.get('content-type')).toBe('image/jpeg');
    expect(res.headers.get('cache-control')).toContain('max-age=604800');
    expect(new Uint8Array(await res.arrayBuffer())).toEqual(
      new Uint8Array([1, 2, 3])
    );
  });

  it('refuses non images, errors and missing types', async () => {
    upstream('<html>', { headers: { 'content-type': 'text/html' } });
    expect((await call(COVER)).status).toBe(502);
    upstream('x', { status: 404, headers: { 'content-type': 'image/png' } });
    expect((await call(COVER)).status).toBe(502);
    upstream('x', { status: 200 });
    expect((await call(COVER)).status).toBe(502);
  });

  it('refuses images that are too big', async () => {
    upstream(new Uint8Array(6 * 1024 * 1024 + 1), {
      headers: { 'content-type': 'image/png' },
    });
    expect((await call(COVER)).status).toBe(413);
  });

  it('answers 502 when the fetch throws', async () => {
    jest.spyOn(global, 'fetch').mockRejectedValue(new Error('timeout'));
    expect((await call(COVER)).status).toBe(502);
  });
});
