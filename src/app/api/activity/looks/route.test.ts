/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server';
import { requireSessionIdentity } from '@/server/auth/session';
import { getActivityLooks } from '@/server/gy-books/activityLooks';
import { ApiError } from '@/server/http/ApiError';
import { POST } from './route';

jest.mock('@/server/auth/session', () => ({
  requireSessionIdentity: jest.fn(),
}));
jest.mock('@/server/gy-books/activityLooks', () => ({
  getActivityLooks: jest.fn(async () => ({ ok: true })),
}));
const send = (body: string) =>
  POST(new NextRequest('http://localhost/x', { method: 'POST', body }));

beforeEach(() => jest.clearAllMocks());

describe('POST /api/activity/looks', () => {
  it('passes on the valid reads', async () => {
    const read = { profileId: 'ana', bookId: '1' };
    const reads = [read, null, { profileId: 'leo' }];
    const response = await send(JSON.stringify({ reads }));
    expect(await response.json()).toEqual({ ok: true });
    expect(getActivityLooks).toHaveBeenCalledWith([read]);
  });

  it.each(['nope', '{}'])('rejects %p', async (body) => {
    expect((await send(body)).status).toBe(400);
  });

  it('needs a session', async () => {
    (requireSessionIdentity as jest.Mock).mockRejectedValueOnce(
      ApiError.unauthorized()
    );
    expect((await send('{"reads":[]}')).status).toBe(401);
    expect(getActivityLooks).not.toHaveBeenCalled();
  });
});
