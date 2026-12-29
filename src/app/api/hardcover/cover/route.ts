import { isAllowedCoverUrl } from '@/utils/three/coverUrl';
import { NextRequest, NextResponse } from 'next/server';

const MAX_BYTES = 6 * 1024 * 1024;
const TIMEOUT_MS = 8000;

const fail = (status: number) =>
  NextResponse.json({ error: 'Cover unavailable' }, { status });

/** Same-origin copy of a cover so the 3D scenes can use it as a WebGL texture. */
export async function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get('url');
  if (!raw || !isAllowedCoverUrl(raw)) return fail(400);

  try {
    const upstream = await fetch(raw, {
      redirect: 'error',
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const type = upstream.headers.get('content-type') ?? '';
    if (!upstream.ok || !type.startsWith('image/')) return fail(502);

    const body = await upstream.arrayBuffer();
    if (body.byteLength > MAX_BYTES) return fail(413);

    return new NextResponse(body, {
      headers: {
        'Content-Type': type,
        'Cache-Control': 'public, max-age=604800, immutable',
      },
    });
  } catch {
    return fail(502);
  }
}
