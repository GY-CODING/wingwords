import { Profile } from '@gycoding/nebula';
import type { UUID } from 'node:crypto';
import { Friend, User as CommunityUser } from '@/domain/friend.model';
import { User } from '@/domain/user.model';

/** Session user as the UI context stores it. */
export const toSessionUser = (profile: Profile): User => ({
  id: profile.id as UUID,
  username: profile.username,
  picture: profile.picture,
  phoneNumber: profile.phoneNumber ?? null,
  biography: profile.biography ?? '',
});

export const toFriend = (profile: Profile): Friend => ({
  id: profile.id as UUID,
  username: profile.username,
  picture: profile.picture,
  phoneNumber: profile.phoneNumber,
  biography: profile.biography,
});

/** Profile in community lists (search, requests), with the friendship flag. */
export const toCommunityUser = (profile: Profile): CommunityUser => ({
  ...toFriend(profile),
  isFriend: profile.isFriend ?? false,
});
