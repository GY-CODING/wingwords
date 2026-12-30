import { MAX_ACTIVITY_LOOKS, ReadBook } from '@/domain/activityLook.model';
import { requireSessionIdentity } from '@/server/auth/session';
import { getActivityLooks } from '@/server/gy-books/activityLooks';
import { ApiError } from '@/server/http/ApiError';
import { toErrorResponse } from '@/server/http/routeHandler';
import { NextRequest, NextResponse } from 'next/server';

const isReadBook = (read: Partial<ReadBook> | null): read is ReadBook =>
  typeof read?.profileId === 'string' && typeof read.bookId === 'string';

/** A read, by POST because of the size of what it asks for. */
export async function POST(request: NextRequest): Promise<NextResponse> {
  try {
    await requireSessionIdentity();
    const body = await request.json().catch(() => null);
    if (!Array.isArray(body?.reads))
      throw ApiError.invalidRequest('"reads" must be a list');
    const reads = body.reads.slice(0, MAX_ACTIVITY_LOOKS).filter(isReadBook);
    return NextResponse.json(await getActivityLooks(reads));
  } catch (error) {
    return toErrorResponse(error, request.nextUrl.pathname);
  }
}
