import { WW } from '@/app/components/ww/tokens';
import { Box, Skeleton } from '@mui/material';
import React from 'react';

const bone = { bgcolor: WW.surface } as const;

export const ListDetailSkeleton: React.FC = () => (
  <Box aria-busy="true">
    <Skeleton variant="text" width="50%" height={96} sx={bone} />
    <Skeleton variant="text" width="35%" height={28} sx={bone} />
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'repeat(2, minmax(0,1fr))',
          sm: 'repeat(3, minmax(0,1fr))',
          lg: 'repeat(5, minmax(0,1fr))',
        },
        gap: { xs: '32px 18px', md: '48px 32px' },
        mt: { xs: 6, md: 12 },
      }}
    >
      {Array.from({ length: 5 }, (_, i) => (
        <Skeleton
          key={i}
          variant="rounded"
          sx={{
            ...bone,
            height: 'auto',
            aspectRatio: '2 / 3',
            borderRadius: '6px',
          }}
        />
      ))}
    </Box>
  </Box>
);
