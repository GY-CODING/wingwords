/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server';
import { activityRepository } from '@/server/gy-books/activity.repository';
import { bookRepository } from '@/server/gy-books/book.repository';
import { friendRepository } from '@/server/gy-books/friend.repository';
import { listRepository } from '@/server/gy-books/list.repository';
import { profileRepository } from '@/server/gy-books/profile.repository';
import { GET as getActivity } from './activity/route';
import { GET as getBook } from './books/[id]/route';
import { GET as getFriendRequests } from './friends/requests/route';
import { GET as getFriends } from './friends/route';
import { GET as getList } from './lists/[id]/route';
import { GET as getLists } from './lists/route';
import { GET as getMe } from './me/route';
import { GET as getProfileBooks } from './profiles/[id]/books/route';
import { GET as getProfile } from './profiles/[id]/route';
import { GET as searchProfiles } from './profiles/route';

jest.mock('@/utils/logger', () => ({ logger: { error: jest.fn() } }));
jest.mock('@/server/gy-books/activity.repository', () => ({
  activityRepository: { listFeed: jest.fn() },
}));
jest.mock('@/server/gy-books/book.repository', () => ({
  bookRepository: {
    get: jest.fn(),
    listByProfile: jest.fn(),
  },
}));
jest.mock('@/server/gy-books/friend.repository', () => ({
  friendRepository: { list: jest.fn(), listReceivedRequests: jest.fn() },
}));
jest.mock('@/server/gy-books/list.repository', () => ({
  listRepository: { listOwn: jest.fn(), get: jest.fn() },
}));
jest.mock('@/server/gy-books/profile.repository', () => ({
  profileRepository: { getOwn: jest.fn(), get: jest.fn(), search: jest.fn() },
}));

const call = (
  handler: (r: NextRequest, c: { params: Promise<never> }) => Promise<Response>,
  path: string,
  params: Record<string, string> = {}
) =>
  handler(new NextRequest(`http://localhost${path}`), {
    params: Promise.resolve(params as never),
  });

beforeEach(() => jest.clearAllMocks());

describe('GET route handlers', () => {
  it.each([
    ['/api/me', getMe, profileRepository.getOwn, {}, []],
    ['/api/friends', getFriends, friendRepository.list, {}, []],
    [
      '/api/friends/requests',
      getFriendRequests,
      friendRepository.listReceivedRequests,
      {},
      [],
    ],
    ['/api/lists', getLists, listRepository.listOwn, {}, []],
    ['/api/lists/l1', getList, listRepository.get, { id: 'l1' }, ['l1']],
    ['/api/books/b1', getBook, bookRepository.get, { id: 'b1' }, ['b1']],
    [
      '/api/profiles/p1',
      getProfile,
      profileRepository.get,
      { id: 'p1' },
      ['p1'],
    ],
  ])('%s calls its repository', async (path, handler, repo, params, args) => {
    (repo as jest.Mock).mockResolvedValue({ ok: true });
    const response = await call(handler as never, path, params);
    expect(repo).toHaveBeenCalledWith(...args);
    await expect(response.json()).resolves.toEqual({ ok: true });
  });

  it('pages the activity feed with defaults', async () => {
    (activityRepository.listFeed as jest.Mock).mockResolvedValue({
      items: [],
      hasNext: false,
    });
    await call(getActivity as never, '/api/activity?page=3');
    expect(activityRepository.listFeed).toHaveBeenCalledWith({
      page: 3,
      size: expect.any(Number),
    });
  });

  it('pages a profile library', async () => {
    (bookRepository.listByProfile as jest.Mock).mockResolvedValue([]);
    await call(getProfileBooks as never, '/api/profiles/p1/books?size=5', {
      id: 'p1',
    });
    expect(bookRepository.listByProfile).toHaveBeenCalledWith('p1', {
      page: 0,
      size: 5,
    });
  });

  it('searches profiles by a trimmed query', async () => {
    (profileRepository.search as jest.Mock).mockResolvedValue([]);
    await call(searchProfiles as never, '/api/profiles?query=%20ana%20');
    expect(profileRepository.search).toHaveBeenCalledWith('ana');
  });

  it('rejects a search without a query', async () => {
    const response = await call(searchProfiles as never, '/api/profiles');
    expect(response.status).toBe(400);
    expect(profileRepository.search).not.toHaveBeenCalled();
  });
});
