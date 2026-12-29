import { WwAvatar } from '@/app/components/ww/WwAvatar';
import { WW } from '@/app/components/ww/tokens';
import { Box } from '@mui/material';
import Link from 'next/link';
import React from 'react';

interface PersonCardProps {
  person: { id: string; username: string; picture?: string | null };
  /** What can be done with them, on top of the link to their profile. */
  children: React.ReactNode;
}

export const PersonCard: React.FC<PersonCardProps> = ({ person, children }) => (
  <Box
    sx={{
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      gap: 2,
      minWidth: 0,
      p: 2,
      borderRadius: '24px',
      background: WW.surface,
      fontFamily: WW.serif,
      transition: 'background-color .2s',
      '&:hover': { background: WW.surfaceHover },
    }}
  >
    <WwAvatar name={person.username} src={person.picture} size={64} />
    <Box
      component={Link}
      href={`/users/${person.id}`}
      sx={{
        flex: 1,
        minWidth: 0,
        color: WW.ink,
        fontSize: 19,
        fontWeight: 600,
        textDecoration: 'none',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        '&::after': {
          content: '""',
          position: 'absolute',
          inset: 0,
          borderRadius: '24px',
        },
        '&:focus-visible': { outline: 'none' },
        '&:focus-visible::after': { outline: `2px solid ${WW.lilac}` },
      }}
    >
      {person.username}
    </Box>
    <Box sx={{ position: 'relative', zIndex: 1, flexShrink: 0 }}>
      {children}
    </Box>
  </Box>
);
