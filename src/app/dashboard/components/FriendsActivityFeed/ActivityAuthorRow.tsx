import { Box } from '@mui/material';
import React from 'react';
import { ActivityAuthorAvatar } from './ActivityAuthorAvatar';

interface ActivityAuthorRowProps {
  authorId: string;
  username: string | null;
  picture: string | null;
  /** Spacing in MUI units; the phone card is tighter. */
  spacing: number;
  onUserClick: (userId: string) => void;
  children: React.ReactNode;
}

/** Avatar and name of whoever did the activity; opens their profile. */
export function ActivityAuthorRow({
  authorId,
  username,
  picture,
  spacing,
  onUserClick,
  children,
}: Readonly<ActivityAuthorRowProps>) {
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: spacing,
        mb: spacing,
        cursor: authorId ? 'pointer' : 'default',
        WebkitTapHighlightColor: 'transparent',
        borderRadius: 2,
        p: 0.5,
        mx: -0.5,
        transition: 'background 0.15s ease',
        '&:hover': authorId ? { background: 'rgba(255, 255, 255, 0.04)' } : {},
      }}
      onClick={(e) => {
        e.stopPropagation();
        if (authorId) onUserClick(authorId);
      }}
    >
      <ActivityAuthorAvatar username={username} picture={picture} />
      {children}
    </Box>
  );
}
