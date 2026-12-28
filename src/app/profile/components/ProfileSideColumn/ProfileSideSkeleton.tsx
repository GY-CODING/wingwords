import { Box, Skeleton } from '@mui/material';
import React from 'react';

const block = { bgcolor: 'rgba(255, 255, 255, 0.06)' };

/** The left column while the profile loads: same card and tab rows as `ProfileSideHeader` and `ProfileSideTabs`. */
export const ProfileSideSkeleton: React.FC = () => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.75 }}>
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
        p: 1.75,
        background: 'rgba(255, 255, 255, 0.03)',
        border: '1px solid rgba(255, 255, 255, 0.06)',
        borderRadius: '20px',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Skeleton variant="circular" width={60} height={60} sx={block} />
        <Box
          sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 0.75 }}
        >
          <Skeleton variant="rounded" width="70%" height={20} sx={block} />
          <Skeleton
            variant="rounded"
            width={80}
            height={22}
            sx={{ ...block, borderRadius: '11px' }}
          />
        </Box>
      </Box>
      <Skeleton
        variant="rounded"
        height={52}
        sx={{ ...block, borderRadius: '12px' }}
      />
      <Box sx={{ display: 'flex', gap: 1 }}>
        {[0, 1, 2, 3].map((i) => (
          <Skeleton
            key={i}
            variant="rounded"
            height={40}
            sx={{ ...block, flex: 1, borderRadius: '10px' }}
          />
        ))}
      </Box>
      <Box sx={{ display: 'flex', gap: 1 }}>
        {[0, 1, 2, 3].map((i) => (
          <Skeleton
            key={i}
            variant="rounded"
            height={40}
            sx={{ ...block, flex: 1, borderRadius: '12px' }}
          />
        ))}
      </Box>
    </Box>
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      {[0, 1, 2, 3, 4].map((i) => (
        <Skeleton
          key={i}
          variant="rounded"
          height={46}
          sx={{ ...block, borderRadius: '14px' }}
        />
      ))}
    </Box>
  </Box>
);
