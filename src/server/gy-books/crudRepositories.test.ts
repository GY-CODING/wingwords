/**
 * @jest-environment node
 */
import { EFriendRequestCommand } from '@gycoding/nebula';
import { EAuthMode, gyBooksClient } from '../http/gyBooksClient';
import { activityRepository } from './activity.repository';
import { bookRepository } from './book.repository';
import { BOOKS_ENDPOINTS } from './endpoints';
import { friendRepository } from './friend.repository';
import { listRepository } from './list.repository';
import { hallOfFameRepository, profileRepository } from './profile.repository';

jest.mock('../auth/session', () => ({
  getSessionIdentity: jest.fn(),
  requireSessionIdentity: jest.fn(),
}));
jest.mock('../http/gyBooksClient', () => ({
  ...jest.requireActual('../http/gyBooksClient'),
  gyBooksClient: {
    get: jest.fn(),
    getPage: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  },
}));

const client = gyBooksClient as jest.Mocked<typeof gyBooksClient>;

beforeEach(() => {
  jest.resetAllMocks();
  delete process.env.GY_DATA_SOURCE;
});

describe('activityRepository', () => {
  it('reads the feed by page', async () => {
    await activityRepository.listFeed({ page: 1, size: 20 });
    expect(client.getPage).toHaveBeenCalledWith(BOOKS_ENDPOINTS.activity, {
      page: 1,
      size: 20,
    });
  });

  it('creates and reacts to activities', async () => {
    await activityRepository.create('hello');
    await activityRepository.react({ id: 'a1', profileId: 'p1' });
    expect(client.post).toHaveBeenCalledWith(BOOKS_ENDPOINTS.activity, {
      body: { message: 'hello' },
    });
    expect(client.patch).toHaveBeenCalledWith(BOOKS_ENDPOINTS.activity, {
      body: { id: 'a1', profileId: 'p1' },
    });
  });
});

describe('bookRepository writes', () => {
  it('reads a library with an optional session', async () => {
    await bookRepository.listByProfile('p1', { page: 0, size: 50 });
    expect(client.get).toHaveBeenCalledWith(BOOKS_ENDPOINTS.library('p1'), {
      auth: EAuthMode.OPTIONAL,
      query: { page: 0, size: 50 },
    });
  });

  it('updates and removes the reading data', async () => {
    await bookRepository.updateUserData('b1', { rating: 4 });
    await bookRepository.remove('b1');
    expect(client.patch).toHaveBeenCalledWith(BOOKS_ENDPOINTS.book('b1'), {
      body: { userData: { rating: 4 } },
    });
    expect(client.delete).toHaveBeenCalledWith(BOOKS_ENDPOINTS.book('b1'));
  });

  it('rethrows errors that are not a 404', async () => {
    const { getSessionIdentity } = jest.requireMock('../auth/session');
    getSessionIdentity.mockResolvedValue(null);
    client.get.mockRejectedValue(new Error('boom'));
    await expect(bookRepository.get('b1')).rejects.toThrow('boom');
  });

  it('rethrows a 4xx from the private book', async () => {
    const { getSessionIdentity } = jest.requireMock('../auth/session');
    const { ApiError } = jest.requireActual('../http/ApiError');
    getSessionIdentity.mockResolvedValue({ userId: 'u', idToken: 't' });
    client.get.mockRejectedValue(
      new ApiError({ status: 403, code: 'F', message: 'f' })
    );
    await expect(bookRepository.get('b1')).rejects.toMatchObject({
      status: 403,
    });
  });
});

describe('friendRepository', () => {
  it('lists, removes and requests friends', async () => {
    await friendRepository.list();
    await friendRepository.remove('p2');
    await friendRepository.sendRequest('p3');
    expect(client.get).toHaveBeenCalledWith(BOOKS_ENDPOINTS.friends);
    expect(client.delete).toHaveBeenCalledWith(BOOKS_ENDPOINTS.friend('p2'));
    expect(client.post).toHaveBeenCalledWith(BOOKS_ENDPOINTS.friendRequests, {
      body: { to: 'p3' },
    });
  });

  it('reads received requests from the API by default', async () => {
    await friendRepository.listReceivedRequests();
    expect(client.get).toHaveBeenCalledWith(BOOKS_ENDPOINTS.friendRequests);
  });

  it('answers a request', async () => {
    await friendRepository.manageRequest('r1', EFriendRequestCommand.ACCEPT);
    expect(client.post).toHaveBeenCalledWith(
      BOOKS_ENDPOINTS.manageFriendRequest,
      {
        query: { requestId: 'r1' },
        body: { command: EFriendRequestCommand.ACCEPT },
      }
    );
  });
});

describe('listRepository', () => {
  it('calls every list endpoint', async () => {
    const list = { name: 'Fav', books: [] };
    await listRepository.listOwn();
    await listRepository.get('l1');
    await listRepository.create(list as never);
    await listRepository.update({ id: 'l1', name: 'New' } as never);
    await listRepository.move('l1', 2);
    await listRepository.remove('l1');
    await listRepository.addBook('l1', 'b1');
    await listRepository.removeBook('l1', 'b1');

    expect(client.get.mock.calls).toEqual([
      [BOOKS_ENDPOINTS.lists],
      [BOOKS_ENDPOINTS.list('l1')],
    ]);
    expect(client.post.mock.calls).toEqual([
      [BOOKS_ENDPOINTS.lists, { body: list }],
      [BOOKS_ENDPOINTS.listBooks('l1'), { body: { bookId: 'b1' } }],
    ]);
    expect(client.patch.mock.calls).toEqual([
      [BOOKS_ENDPOINTS.lists, { body: { id: 'l1', name: 'New' } }],
      [BOOKS_ENDPOINTS.listOrder('l1'), { body: { order: 2 } }],
    ]);
    expect(client.delete.mock.calls).toEqual([
      [BOOKS_ENDPOINTS.list('l1')],
      [BOOKS_ENDPOINTS.listBook('l1', 'b1')],
    ]);
  });
});

describe('profileRepository and hallOfFameRepository', () => {
  it('reads and searches profiles', async () => {
    await profileRepository.get('p1');
    await profileRepository.search('ana');
    expect(client.get.mock.calls).toEqual([
      [BOOKS_ENDPOINTS.profile('p1')],
      [BOOKS_ENDPOINTS.profiles, { query: { query: 'ana' } }],
    ]);
  });

  it('updates the biography and the Hall of Fame', async () => {
    await profileRepository.updateBiography('bio');
    await hallOfFameRepository.addBook('b1');
    await hallOfFameRepository.removeBook('b1');
    await hallOfFameRepository.setQuote('quote');
    expect(client.patch.mock.calls).toEqual([
      [BOOKS_ENDPOINTS.biography, { body: { biography: 'bio' } }],
      [BOOKS_ENDPOINTS.hallOfFameBook, { body: { bookId: 'b1' } }],
      [BOOKS_ENDPOINTS.hallOfFameQuote, { body: { quote: 'quote' } }],
    ]);
    expect(client.delete).toHaveBeenCalledWith(
      BOOKS_ENDPOINTS.hallOfFameBookById('b1')
    );
  });
});
