import { PAGE_MAX, PAGE_X, WW } from '@/app/components/ww/tokens';
import { Box, Skeleton } from '@mui/material';
import React from 'react';

const bone = { bgcolor: WW.surface } as const;

/** Same frame as the book hero, so the page does not jump when it arrives. */
export default function BookDetailsSkeleton() {
  return (
    <Box
      sx={{
        maxWidth: PAGE_MAX,
        mx: 'auto',
        px: PAGE_X,
        boxSizing: 'border-box',
        minHeight: { md: 620 },
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: '1fr 560px' },
        alignItems: 'center',
        gap: 6,
        py: 5,
      }}
    >
      <Skeleton
        variant="rounded"
        sx={{
          ...bone,
          justifySelf: 'center',
          width: 240,
          height: 360,
          borderRadius: '8px',
        }}
      />
      <Box>
        <Skeleton variant="text" width="90%" height={80} sx={bone} />
        <Skeleton variant="text" width="50%" height={36} sx={bone} />
        <Skeleton
          variant="rounded"
          width={260}
          height={48}
          sx={{ ...bone, mt: 4 }}
        />
      </Box>
    </Box>
  );
}
