import { Box } from '@mui/material';
import React from 'react';
import { cardSx } from '../tokens';
import { WwBone, WwBoneLines } from '../WwBone';

/** An activity of the feed: who, what, when and the cover. */
export const FeedItemBone: React.FC = () => (
  <Box
    aria-busy="true"
    sx={{
      ...cardSx,
      display: 'grid',
      gridTemplateColumns: {
        xs: '44px minmax(0,1fr) 68px',
        sm: '56px minmax(0,1fr) 92px',
      },
      gap: { xs: 1.5, sm: 2.25 },
      p: { xs: 2, sm: 3 },
    }}
  >
    <WwBone
      r="50%"
      sx={{ width: { xs: 44, sm: 52 }, height: { xs: 44, sm: 52 } }}
    />
    <Box sx={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
      <WwBoneLines lines={2} h={18} sx={{ pt: 0.75 }} />
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mt: 'auto',
          pt: 2,
        }}
      >
        <WwBone w={84} h={15} />
        <WwBone w={66} h={44} r={14} />
      </Box>
    </Box>
    <WwBone r={5} sx={{ aspectRatio: '2 / 3' }} />
  </Box>
);

/** The strip of friends with their names. */
export const FriendStripBone: React.FC = () => (
  <Box sx={{ display: 'flex', gap: 1.75, py: 1.5, overflow: 'hidden' }}>
    {Array.from({ length: 7 }, (_, i) => (
      <Box
        key={i}
        sx={{
          width: 80,
          flexShrink: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 1.25,
        }}
      >
        <WwBone w={62} h={62} r="50%" />
        <WwBone w={52} h={14} />
      </Box>
    ))}
  </Box>
);
