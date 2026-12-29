import { FriendRequest as ApiFriendRequest } from '@gycoding/nebula';
import type { UUID } from 'node:crypto';

export interface Friend {
  id: UUID;
  username: string;
  biography?: string;
  phoneNumber: string;
  picture: string;
}

export interface User extends Friend {
  id: UUID;
  username: string;
  biography?: string;
  phoneNumber: string;
  picture: string;
  isFriend?: boolean;
}

/** A received friend request together with its sender. */
export interface FriendRequestWithUser extends ApiFriendRequest {
  user: User;
}
