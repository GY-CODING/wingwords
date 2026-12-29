import { UserAvatar } from '@/app/components/atoms/UserAvatar';
import { Skeleton } from '@mui/material';
import React from 'react';

interface ActivityAuthorAvatarProps {
  /** `null` while the author's profile is still loading. */
  username: string | null;
  picture: string | null;
}

export function ActivityAuthorAvatar({
  username,
  picture,
}: Readonly<ActivityAuthorAvatarProps>) {
  if (username === null) {
    return (
      <Skeleton
        variant="circular"
        width={32}
        height={32}
        animation="wave"
        sx={{ bgcolor: 'rgba(255, 255, 255, 0.04)' }}
      />
    );
  }
  return (
    <UserAvatar
      src={picture}
      alt={username}
      size={32}
      sx={{ border: '1.5px solid rgba(255, 255, 255, 0.1)' }}
    />
  );
}
