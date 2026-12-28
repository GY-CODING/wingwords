import { Activity, HallOfFame, Profile } from '@gycoding/nebula';
import { ObjectId } from 'mongodb';

/** `GYAccounts.Metadata`: one document per Auth0 user. */
export interface AccountsMetadataDocument {
  userId: string;
  profile: Pick<
    Profile,
    'id' | 'username' | 'picture' | 'email' | 'phoneNumber'
  >;
}

/** `GYBooks.Metadata`: one document per profile. */
export interface BooksMetadataDocument {
  profileId: string;
  biography?: string;
  hallOfFame?: HallOfFame;
  activity?: Activity[];
  friends?: string[];
}

/** `GYBooks.FriendRequest`. */
export interface FriendRequestDocument {
  _id: ObjectId;
  id?: string;
  from: string;
  to: string;
}

export const MONGO_COLLECTIONS = {
  metadata: 'Metadata',
  friendRequests: 'FriendRequest',
} as const;
