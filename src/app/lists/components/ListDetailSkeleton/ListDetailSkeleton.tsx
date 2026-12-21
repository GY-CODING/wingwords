'use client';

import React from 'react';
import { Box, Skeleton } from '@mui/material';

export const ListDetailSkeleton: React.FC = () => (
  <Box>
    <Skeleton
      variant="text"
      width={200}
      height={38}
      sx={{ bgcolor: 'rgba(255,255,255,0.06)', mb: 1 }}
    />
    <Skeleton
      variant="text"
      width={320}
      height={18}
      sx={{ bgcolor: 'rgba(255,255,255,0.04)', mb: 3 }}
    />
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'repeat(2,1fr)',
          sm: 'repeat(3,1fr)',
          md: 'repeat(4,1fr)',
          lg: 'repeat(5,1fr)',
        },
        gap: 1.5,
      }}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <Box key={i} sx={{ borderRadius: '10px', overflow: 'hidden' }}>
          <Skeleton
            variant="rectangular"
            sx={{ paddingTop: '150%', bgcolor: 'rgba(255,255,255,0.05)' }}
          />
          <Box sx={{ p: 1.25, background: 'rgba(255,255,255,0.02)' }}>
            <Skeleton
              variant="text"
              width="75%"
              height={14}
              sx={{ bgcolor: 'rgba(255,255,255,0.05)' }}
            />
          </Box>
        </Box>
      ))}
    </Box>
  </Box>
);
