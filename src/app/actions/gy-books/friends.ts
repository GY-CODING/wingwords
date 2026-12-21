'use server';

import { EFriendRequestCommand } from '@gycoding/nebula';
import { friendRepository } from '@/server/gy-books/friend.repository';

export async function sendFriendRequest(profileId: string): Promise<void> {
  await friendRepository.sendRequest(profileId);
}

export async function answerFriendRequest(
  requestId: string,
  command: EFriendRequestCommand
): Promise<void> {
  await friendRepository.manageRequest(requestId, command);
}

export async function removeFriend(profileId: string): Promise<void> {
  await friendRepository.remove(profileId);
}
