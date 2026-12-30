import { Box } from '@mui/material';
import Link from 'next/link';
import React from 'react';
import { WwAvatar } from './WwAvatar';
import { pressSx, WW } from './tokens';

export interface StripPerson {
  id: string;
  name: string;
  picture?: string | null;
}

interface FriendStripProps {
  people: StripPerson[];
  label: string;
  centered?: boolean;
}

/** Friends side by side, each with their name and a link to their profile. */
export const FriendStrip: React.FC<FriendStripProps> = ({
  people,
  label,
  centered,
}) => (
  <Box
    component="ul"
    aria-label={label}
    sx={{
      listStyle: 'none',
      display: 'flex',
      gap: { xs: 1, sm: 1.75 },
      // Room for the glow, which the scroll box would cut.
      m: '0 -12px',
      p: '12px',
      overflowX: 'auto',
      scrollbarWidth: 'none',
      '&::-webkit-scrollbar': { display: 'none' },
      // `safe` keeps the first ones reachable when they do not all fit.
      justifyContent: centered ? 'safe center' : 'flex-start',
    }}
  >
    {people.map((p) => (
      <Box component="li" key={p.id} sx={{ flexShrink: 0 }}>
        <Box
          component={Link}
          href={`/users/${p.id}`}
          sx={{
            width: 80,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 1.25,
            borderRadius: '14px',
            textDecoration: 'none',
            fontFamily: WW.serif,
            fontSize: 15,
            fontWeight: 700,
            color: WW.ink,
            ...pressSx,
            '&:hover': { transform: 'translateY(-2px)', color: WW.lavender },
          }}
        >
          <WwAvatar name={p.name} src={p.picture} size={62} ring />
          <Box
            component="span"
            sx={{
              maxWidth: '100%',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {p.name}
          </Box>
        </Box>
      </Box>
    ))}
  </Box>
);
