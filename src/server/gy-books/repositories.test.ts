/**
 * @jest-environment node
 */
import { Profile } from '@gycoding/nebula';
import { getSessionIdentity } from '../auth/session';
import { ApiError } from '../http/ApiError';
import { gyBooksClient } from '../http/gyBooksClient';
import { bookRepository } from './book.repository';
import { BOOKS_ENDPOINTS } from './endpoints';
import { friendRepository } from './friend.repository';
import { getReceivedFriendRequestsFromMongo } from './mongo/friendRequest.mongo';
import { getOwnProfileFromMongo } from './mongo/profile.mongo';
import { profileRepository } from './profile.repository';

jest.mock('../auth/session', () => ({
  getSessionIdentity: jest.fn(),
  requireSessionIdentity: jest.fn(),
}));
jest.mock('../http/gyBooksClient', () => ({
  ...jest.requireActual('../http/gyBooksClient'),
  gyBooksClient: {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  },
}));
jest.mock('./mongo/profile.mongo', () => ({
  getOwnProfileFromMongo: jest.fn(),
}));
jest.mock('./mongo/friendRequest.mongo', () => ({
  getReceivedFriendRequestsFromMongo: jest.fn(),
}));

const mockGet = gyBooksClient.get as jest.Mock;
const mockSession = getSessionIdentity as jest.Mock;
const ownProfile = { id: 'me' } as Profile;
const apiError = (status: number) =>
  new ApiError({ status, code: 'X', message: 'x' });

describe('bookRepository.get', () => {
  beforeEach(() => jest.clearAllMocks());

  it('uses the public book without a session', async () => {
    mockSession.mockResolvedValue(null);
    mockGet.mockResolvedValue({ id: '1' });

    await bookRepository.get('1');

    expect(mockGet).toHaveBeenCalledTimes(1);
    expect(mockGet.mock.calls[0][0]).toBe(BOOKS_ENDPOINTS.publicBook('1'));
  });

  it('falls back to the public book when the private one fails with 5xx', async () => {
    mockSession.mockResolvedValue({ userId: 'u', idToken: 't' });
    mockGet
      .mockRejectedValueOnce(apiError(502))
      .mockResolvedValueOnce({ id: '1' });

    await expect(bookRepository.get('1')).resolves.toEqual({ id: '1' });
    expect(mockGet.mock.calls[1][0]).toBe(BOOKS_ENDPOINTS.publicBook('1'));
  });

  it('returns null for an unknown book', async () => {
    mockSession.mockResolvedValue({ userId: 'u', idToken: 't' });
    mockGet.mockRejectedValue(apiError(404));

    await expect(bookRepository.get('1')).resolves.toBeNull();
  });
});

describe('data source selection', () => {
  const originalSource = process.env.GY_DATA_SOURCE;
  afterEach(() => {
    process.env.GY_DATA_SOURCE = originalSource;
    jest.clearAllMocks();
  });

  it('reads the own profile from the API by default', async () => {
    delete process.env.GY_DATA_SOURCE;
    mockGet.mockResolvedValue(ownProfile);

    await profileRepository.getOwn();

    expect(mockGet).toHaveBeenCalledWith(BOOKS_ENDPOINTS.ownProfile);
    expect(getOwnProfileFromMongo).not.toHaveBeenCalled();
  });

  it('reads the own profile from Mongo with GY_DATA_SOURCE=mongo', async () => {
    process.env.GY_DATA_SOURCE = 'mongo';
    (getOwnProfileFromMongo as jest.Mock).mockResolvedValue(ownProfile);

    await expect(profileRepository.getOwn()).resolves.toBe(ownProfile);
    expect(mockGet).not.toHaveBeenCalled();
  });

  it('only reads the session user friend requests from Mongo', async () => {
    process.env.GY_DATA_SOURCE = 'MONGO';
    (getOwnProfileFromMongo as jest.Mock).mockResolvedValue(ownProfile);
    (getReceivedFriendRequestsFromMongo as jest.Mock).mockResolvedValue([]);

    await friendRepository.listReceivedRequests();

    expect(getReceivedFriendRequestsFromMongo).toHaveBeenCalledWith('me');
  });

  it('rejects an unknown data source', async () => {
    process.env.GY_DATA_SOURCE = 'redis';
    expect(() => profileRepository.getOwn()).toThrow(/Invalid GY_DATA_SOURCE/);
  });
});

describe('bookRepository.editionsByProfile', () => {
  beforeEach(() => mockGet.mockReset());

  const page = (length: number, editionId?: string) =>
    Array.from({ length }, (_, i) => ({ id: `${i}`, userData: { editionId } }));

  it('stops at the first short page and keeps the chosen editions', async () => {
    mockGet
      .mockResolvedValueOnce(page(200))
      .mockResolvedValueOnce([
        { id: '1', userData: { editionId: '10' } },
        { id: '2', userData: { editionId: '' } },
        { id: '3' },
      ]);
    await expect(bookRepository.editionsByProfile('p')).resolves.toEqual({
      '1': '10',
    });
    expect(mockGet).toHaveBeenCalledTimes(2);
  });

  it('gives up on a list that never ends', async () => {
    mockGet.mockResolvedValue(page(200));
    await expect(bookRepository.editionsByProfile('p')).resolves.toEqual({});
    expect(mockGet).toHaveBeenCalledTimes(25);
  });
});
