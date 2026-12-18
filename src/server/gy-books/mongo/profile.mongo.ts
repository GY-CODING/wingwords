import 'server-only';
import { Profile } from '@gycoding/nebula';
import { requireSessionIdentity } from '../../auth/session';
import { ApiError, EApiErrorCode } from '../../http/ApiError';
import { EMongoDatabase, getMongoDb } from '../../mongo/mongoClient';
import {
  AccountsMetadataDocument,
  BooksMetadataDocument,
  MONGO_COLLECTIONS,
} from './mongoDocuments';

const EMPTY_HALL_OF_FAME = { books: [], quote: '' };

async function findAccount(userId: string): Promise<AccountsMetadataDocument> {
  const accounts = await getMongoDb(EMongoDatabase.ACCOUNTS);
  const account = await accounts
    .collection<AccountsMetadataDocument>(MONGO_COLLECTIONS.metadata)
    .findOne({ userId }, { projection: { _id: 0, userId: 1, profile: 1 } });
  if (!account?.profile?.id) {
    throw new ApiError({
      status: 404,
      code: EApiErrorCode.NOT_FOUND,
      message: 'Profile not found for the current session',
    });
  }
  return account;
}

/** Own profile rebuilt from Mongo when the API is unreachable. */
export async function getOwnProfileFromMongo(): Promise<Profile> {
  const { userId } = await requireSessionIdentity();
  const { profile } = await findAccount(userId);

  const books = await getMongoDb(EMongoDatabase.BOOKS);
  const booksMetadata = await books
    .collection<BooksMetadataDocument>(MONGO_COLLECTIONS.metadata)
    .findOne({ profileId: profile.id }, { projection: { _id: 0 } });

  return {
    ...profile,
    biography: booksMetadata?.biography ?? '',
    hallOfFame: booksMetadata?.hallOfFame ?? EMPTY_HALL_OF_FAME,
    activity: booksMetadata?.activity ?? [],
  };
}
