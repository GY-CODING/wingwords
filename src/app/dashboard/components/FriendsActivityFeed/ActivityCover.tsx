'use client';

import { Box, ButtonBase } from '@mui/material';
import Image from 'next/image';
import React from 'react';
import { DURATION } from '../../motion/tokens';

interface ActivityCoverProps {
  url: string;
  onClick: () => void;
}

/** The book's cover on the left of the card, as in the iPad feed. */
export const ActivityCover: React.FC<ActivityCoverProps> = ({
  url,
  onClick,
}) => (
  <ButtonBase
    onClick={(e) => {
      e.stopPropagation();
      onClick();
    }}
    tabIndex={-1}
    aria-hidden
    sx={{
      position: 'relative',
      width: { sm: 64, lg: 72 },
      height: { sm: 96, lg: 108 },
      flexShrink: 0,
      alignSelf: 'flex-start',
      borderRadius: '4px 8px 8px 4px',
      overflow: 'hidden',
      boxShadow: 'inset 4px 0 0 rgba(0,0,0,0.25), 0 10px 22px rgba(0,0,0,0.45)',
      transition: `transform ${DURATION.base}s, box-shadow ${DURATION.base}s`,
      '&:hover': {
        transform: 'translateY(-2px) rotate(-1.5deg)',
        boxShadow: '0 14px 26px rgba(147,51,234,0.3)',
      },
    }}
  >
    <Box sx={{ position: 'absolute', inset: 0 }}>
      <Image
        src={url}
        alt=""
        fill
        sizes="72px"
        style={{ objectFit: 'cover' }}
      />
    </Box>
  </ButtonBase>
);
