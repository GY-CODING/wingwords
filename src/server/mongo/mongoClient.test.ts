/**
 * @jest-environment node
 */
import { MongoClient } from 'mongodb';
import { EMongoDatabase, getMongoDb } from './mongoClient';

jest.mock('mongodb', () => ({ MongoClient: jest.fn() }));

describe('getMongoDb', () => {
  const db = jest.fn((name: string) => ({ name }));
  const connect = jest.fn();

  beforeEach(() => {
    globalThis._gyMongoClientPromise = undefined;
    process.env.MONGO_URI = 'mongodb://db.test';
    connect.mockResolvedValue({ db });
    (MongoClient as unknown as jest.Mock).mockImplementation(() => ({
      connect,
    }));
  });

  it('connects once and reuses the client', async () => {
    await expect(getMongoDb(EMongoDatabase.BOOKS)).resolves.toEqual({
      name: 'GYBooks',
    });
    await getMongoDb(EMongoDatabase.ACCOUNTS);
    expect(MongoClient).toHaveBeenCalledTimes(1);
    expect(MongoClient).toHaveBeenCalledWith('mongodb://db.test');
    expect(connect).toHaveBeenCalledTimes(1);
    expect(db).toHaveBeenLastCalledWith('GYAccounts');
  });
});
