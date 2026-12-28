/**
 * @jest-environment node
 */
import { ObjectId } from 'mongodb';
import { requireSessionIdentity } from '../../auth/session';
import { EMongoDatabase, getMongoDb } from '../../mongo/mongoClient';
import { getReceivedFriendRequestsFromMongo } from './friendRequest.mongo';
import { MONGO_COLLECTIONS } from './mongoDocuments';
import { getOwnProfileFromMongo } from './profile.mongo';

jest.mock('../../auth/session', () => ({ requireSessionIdentity: jest.fn() }));
jest.mock('../../mongo/mongoClient', () => ({
  ...jest.requireActual('../../mongo/mongoClient'),
  getMongoDb: jest.fn(),
}));

/** One fake collection per database, answering `findOne` and `find().toArray()`. */
function mockDatabases(data: {
  account?: unknown;
  booksMetadata?: unknown;
  requests?: unknown[];
}) {
  const collections: Record<string, jest.Mock> = {};
  (getMongoDb as jest.Mock).mockImplementation(async (db: EMongoDatabase) => ({
    collection: (collectionName: string) => {
      collections[`${db}.${collectionName}`] = jest.fn();
      return {
        findOne: jest.fn(async () =>
          db === EMongoDatabase.ACCOUNTS ? data.account : data.booksMetadata
        ),
        find: (filter: unknown) => {
          collections[`${db}.${collectionName}`](filter);
          return { toArray: async () => data.requests ?? [] };
        },
      };
    },
  }));
  return collections;
}

const profile = { id: 'p1', username: 'ana', picture: '', email: 'a@test.dev' };

beforeEach(() => {
  jest.clearAllMocks();
  (requireSessionIdentity as jest.Mock).mockResolvedValue({
    userId: 'auth0|1',
    idToken: 't',
  });
});

describe('getOwnProfileFromMongo', () => {
  it('joins the account with the books metadata', async () => {
    const hallOfFame = { books: ['b1'], quote: 'q' };
    mockDatabases({
      account: { userId: 'auth0|1', profile },
      booksMetadata: { biography: 'bio', hallOfFame, activity: [{ id: 'a' }] },
    });
    await expect(getOwnProfileFromMongo()).resolves.toEqual({
      ...profile,
      biography: 'bio',
      hallOfFame,
      activity: [{ id: 'a' }],
    });
  });

  it('fills the missing books metadata with empty values', async () => {
    mockDatabases({ account: { userId: 'auth0|1', profile } });
    await expect(getOwnProfileFromMongo()).resolves.toMatchObject({
      biography: '',
      hallOfFame: { books: [], quote: '' },
      activity: [],
    });
  });

  it('fails with 404 when the account has no profile', async () => {
    mockDatabases({ account: null });
    await expect(getOwnProfileFromMongo()).rejects.toMatchObject({
      status: 404,
    });
  });
});

describe('getReceivedFriendRequestsFromMongo', () => {
  it('keeps the stored id or falls back to the ObjectId', async () => {
    const objectId = new ObjectId();
    const collections = mockDatabases({
      requests: [
        { _id: new ObjectId(), id: 'r1', from: 'p2', to: 'p1' },
        { _id: objectId, from: 'p3', to: 'p1' },
      ],
    });
    await expect(getReceivedFriendRequestsFromMongo('p1')).resolves.toEqual([
      { id: 'r1', from: 'p2', to: 'p1' },
      { id: objectId.toHexString(), from: 'p3', to: 'p1' },
    ]);
    expect(
      collections[`${EMongoDatabase.BOOKS}.${MONGO_COLLECTIONS.friendRequests}`]
    ).toHaveBeenCalledWith({ to: 'p1' });
  });
});
