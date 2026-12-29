import { PAGE_MAX, PAGE_X, WW } from '@/app/components/ww/tokens';
import { Box, Skeleton } from '@mui/material';
import React from 'react';

const bone = { bgcolor: WW.surface } as const;

/** Same shape as the profile hero, so nothing jumps when it loads. */
export const ProfilePageSkeleton: React.FC = () => (
  <Box
    sx={{
      minHeight: { md: 720 },
      maxWidth: PAGE_MAX,
      mx: 'auto',
      px: PAGE_X,
      py: 5,
      boxSizing: 'border-box',
      display: 'grid',
      gridTemplateColumns: { xs: '1fr', md: '440px 1fr' },
      gap: 6,
    }}
  >
    <Box>
      <Skeleton variant="circular" width={96} height={96} sx={bone} />
      <Skeleton
        variant="text"
        width="80%"
        height={72}
        sx={{ ...bone, mt: 3 }}
      />
      <Skeleton variant="text" width="95%" height={28} sx={bone} />
      <Box
        sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 3, mt: 4 }}
      >
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} variant="rounded" height={64} sx={bone} />
        ))}
      </Box>
    </Box>
    <Skeleton
      variant="rounded"
      sx={{ ...bone, height: { xs: 420, md: 620 }, borderRadius: '24px' }}
    />
  </Box>
);

export default ProfilePageSkeleton;
