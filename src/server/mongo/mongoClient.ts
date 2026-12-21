import 'server-only';
import { Db, MongoClient } from 'mongodb';
import { serverEnv } from '../config/serverEnv';

/** Databases mirrored by the contingency (`GY_DATA_SOURCE=mongo`) source. */
export enum EMongoDatabase {
  ACCOUNTS = 'GYAccounts',
  BOOKS = 'GYBooks',
}

declare global {
  // eslint-disable-next-line no-var
  var _gyMongoClientPromise: Promise<MongoClient> | undefined;
}

/**
 * Connects on first use only, so the API data source never needs MONGO_URI.
 * The promise lives on `globalThis` to survive HMR and warm serverless reuse.
 */
function getClient(): Promise<MongoClient> {
  globalThis._gyMongoClientPromise ??= new MongoClient(
    serverEnv.mongoUri
  ).connect();
  return globalThis._gyMongoClientPromise;
}

export async function getMongoDb(database: EMongoDatabase): Promise<Db> {
  return (await getClient()).db(database);
}
