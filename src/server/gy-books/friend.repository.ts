import 'server-only';
import {
  EFriendRequestCommand,
  FriendRequest,
  ManageFriendRequestRequest,
  Profile,
  SendFriendRequestRequest,
} from '@gycoding/nebula';
import { EDataSource, serverEnv } from '../config/serverEnv';
import { gyBooksClient } from '../http/gyBooksClient';
import { BOOKS_ENDPOINTS } from './endpoints';
import { getReceivedFriendRequestsFromMongo } from './mongo/friendRequest.mongo';
import { profileRepository } from './profile.repository';

export const friendRepository = {
  list(): Promise<Profile[]> {
    return gyBooksClient.get<Profile[]>(BOOKS_ENDPOINTS.friends);
  },

  remove(profileId: string): Promise<void> {
    return gyBooksClient.delete(BOOKS_ENDPOINTS.friend(profileId));
  },

  sendRequest(to: string): Promise<Profile> {
    const body: SendFriendRequestRequest = { to };
    return gyBooksClient.post<Profile>(BOOKS_ENDPOINTS.friendRequests, {
      body,
    });
  },

  /** Requests received by the session user, never by an arbitrary profile. */
  async listReceivedRequests(): Promise<FriendRequest[]> {
    if (serverEnv.dataSource === EDataSource.MONGO) {
      const { id } = await profileRepository.getOwn();
      return getReceivedFriendRequestsFromMongo(id);
    }
    return gyBooksClient.get<FriendRequest[]>(BOOKS_ENDPOINTS.friendRequests);
  },

  manageRequest(
    requestId: string,
    command: EFriendRequestCommand
  ): Promise<void> {
    const body: ManageFriendRequestRequest = { command };
    return gyBooksClient.post(BOOKS_ENDPOINTS.manageFriendRequest, {
      query: { requestId },
      body,
    });
  },
};
