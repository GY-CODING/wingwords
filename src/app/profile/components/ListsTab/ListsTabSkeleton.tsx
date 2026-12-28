'use client';

import React from 'react';
import { Box, Skeleton } from '@mui/material';

/** Skeleton row in mobile style (compact horizontal) */
const MobileListRowSkeleton: React.FC = () => (
  <Box
    sx={{
      display: 'flex',
      alignItems: 'center',
      p: '14px 16px',
      gap: 1.5,
      borderRadius: '18px',
      border: '1px solid rgba(255,255,255,0.05)',
      background: 'rgba(255,255,255,0.02)',
    }}
  >
    {/* Name + description */}
    <Box
      sx={{
        flex: 1,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 0.75,
      }}
    >
      <Skeleton
        variant="text"
        width="45%"
        height={18}
        sx={{ bgcolor: 'rgba(255,255,255,0.07)' }}
      />
      <Skeleton
        variant="text"
        width="75%"
        height={12}
        sx={{ bgcolor: 'rgba(255,255,255,0.04)' }}
      />
    </Box>
    {/* Chip + donut */}
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 0.75,
        flexShrink: 0,
      }}
    >
      <Skeleton
        variant="rounded"
        width={24}
        height={18}
        sx={{ bgcolor: 'rgba(168,85,247,0.1)', borderRadius: '9px' }}
      />
      <Skeleton
        variant="circular"
        width={32}
        height={32}
        sx={{ bgcolor: 'rgba(168,85,247,0.08)' }}
      />
      <Skeleton
        variant="text"
        width={20}
        height={10}
        sx={{ bgcolor: 'rgba(255,255,255,0.04)' }}
      />
    </Box>
  </Box>
);

/** Skeleton card in desktop style (horizontal with fan area) */
const DesktopListCardSkeleton: React.FC = () => (
  <Box
    sx={{
      width: ['100%', '100%', 'calc(50% - 8px)'],
      borderRadius: '18px',
      overflow: 'hidden',
      display: 'flex',
      height: 200,
      border: '1px solid rgba(255,255,255,0.05)',
      background: 'rgba(255,255,255,0.02)',
    }}
  >
    <Box
      sx={{
        width: '42%',
        p: '20px 24px',
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
      }}
    >
      <Skeleton
        variant="text"
        width="55%"
        height={22}
        sx={{ bgcolor: 'rgba(255,255,255,0.06)' }}
      />
      <Skeleton
        variant="text"
        width="90%"
        height={14}
        sx={{ bgcolor: 'rgba(255,255,255,0.04)' }}
      />
      <Skeleton
        variant="text"
        width="80%"
        height={14}
        sx={{ bgcolor: 'rgba(255,255,255,0.03)' }}
      />
      <Skeleton
        variant="rounded"
        width={64}
        height={22}
        sx={{ bgcolor: 'rgba(255,255,255,0.04)' }}
      />
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 0.5 }}>
        <Skeleton
          variant="circular"
          width={44}
          height={44}
          sx={{ bgcolor: 'rgba(168,85,247,0.08)', flexShrink: 0 }}
        />
        <Box sx={{ flex: 1 }}>
          <Skeleton
            variant="text"
            width={32}
            height={18}
            sx={{ bgcolor: 'rgba(168,85,247,0.08)' }}
          />
          <Skeleton
            variant="text"
            width={56}
            height={12}
            sx={{ bgcolor: 'rgba(255,255,255,0.04)' }}
          />
        </Box>
      </Box>
    </Box>
    <Box sx={{ flex: 1, bgcolor: 'rgba(168,85,247,0.03)' }} />
  </Box>
);

export const ListsGridSkeleton: React.FC = () => (
  <>
    {/* Mobile: compact rows */}
    <Box
      sx={{
        display: { xs: 'flex', sm: 'none' },
        flexDirection: 'column',
        gap: 1.5,
      }}
    >
      {[1, 2, 3, 4].map((i) => (
        <MobileListRowSkeleton key={i} />
      ))}
    </Box>
    {/* Desktop: card grid */}
    <Box sx={{ display: { xs: 'none', sm: 'flex' }, flexWrap: 'wrap', gap: 2 }}>
      {[1, 2, 3, 4].map((i) => (
        <DesktopListCardSkeleton key={i} />
      ))}
    </Box>
  </>
);
