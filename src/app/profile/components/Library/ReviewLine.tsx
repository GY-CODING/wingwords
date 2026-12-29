import { WW } from '@/app/components/ww/tokens';
import { Box } from '@mui/material';
import React from 'react';

/** First line of a review; it opens the whole text. */
export const ReviewLine: React.FC<{ review: string; onOpen: () => void }> = ({
  review,
  onOpen,
}) => (
  <Box
    component="button"
    type="button"
    onClick={onOpen}
    sx={{
      display: 'block',
      width: '100%',
      minHeight: 28,
      p: 0,
      border: 0,
      background: 'none',
      textAlign: 'left',
      fontFamily: WW.serif,
      fontStyle: 'italic',
      fontSize: 15,
      color: WW.mute,
      cursor: 'pointer',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
      '&:hover': { color: WW.lavender },
      '&:focus-visible': { outline: `2px solid ${WW.lilac}` },
    }}
  >
    «{review}»
  </Box>
);
