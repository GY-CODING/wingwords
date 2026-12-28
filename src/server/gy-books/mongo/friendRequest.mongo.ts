import 'server-only';
import { FriendRequest } from '@gycoding/nebula';
import { EMongoDatabase, getMongoDb } from '../../mongo/mongoClient';
import { FriendRequestDocument, MONGO_COLLECTIONS } from './mongoDocuments';

const toFriendRequest = ({
  _id,
  id,
  from,
  to,
}: FriendRequestDocument): FriendRequest => ({
  id: id ?? _id.toHexString(),
  from,
  to,
});

/** Requests received by `profileId`, which must come from the session. */
export async function getReceivedFriendRequestsFromMongo(
  profileId: string
): Promise<FriendRequest[]> {
  const books = await getMongoDb(EMongoDatabase.BOOKS);
  const requests = await books
    .collection<FriendRequestDocument>(MONGO_COLLECTIONS.friendRequests)
    .find({ to: profileId })
    .toArray();
  return requests.map(toFriendRequest);
}
