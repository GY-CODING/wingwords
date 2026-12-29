import { pressSx, WW } from '@/app/components/ww/tokens';
import { Box } from '@mui/material';
import React from 'react';

interface HallArrowProps {
  side: 'left' | 'right';
  label: string;
  hidden?: boolean;
  onClick: () => void;
}

export const HallArrow: React.FC<HallArrowProps> = ({
  side,
  label,
  hidden,
  onClick,
}) => (
  <Box
    component="button"
    type="button"
    aria-label={label}
    onClick={onClick}
    sx={{
      width: { xs: 44, md: 56 },
      height: { xs: 44, md: 56 },
      borderRadius: '14px',
      border: 0,
      background: WW.raised,
      color: WW.ink,
      cursor: 'pointer',
      display: 'grid',
      placeItems: 'center',
      visibility: hidden ? 'hidden' : 'visible',
      ...pressSx,
    }}
  >
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d={
          side === 'left' ? 'M14.5 5.5 8 12l6.5 6.5' : 'M9.5 5.5 16 12l-6.5 6.5'
        }
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </Box>
);
