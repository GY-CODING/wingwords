import { WwBone } from '@/app/components/ww/WwBone';
import { Box } from '@mui/material';
import React from 'react';

/** Only the Hall of Fame waits in gold. */
const gold = {
  background:
    'linear-gradient(160deg, rgba(251,191,36,.28), rgba(251,191,36,.1))',
} as const;

/** The quote and the books on their stage. */
export const HallBones: React.FC = () => (
  <Box aria-busy="true">
    <WwBone w={420} h={24} sx={{ ...gold, mx: 'auto' }} />
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-end',
        gap: { xs: 1.5, md: 4 },
        height: { xs: 440, md: 'clamp(440px, 58vh, 680px)' },
        pb: 8,
        boxSizing: 'border-box',
      }}
    >
      {[13, 16, 20, 16, 13].map((share, i) => (
        <WwBone
          key={i}
          r={8}
          sx={{
            ...gold,
            width: `${share}%`,
            maxWidth: share * 11,
            aspectRatio: '2 / 3',
          }}
        />
      ))}
    </Box>
  </Box>
);
