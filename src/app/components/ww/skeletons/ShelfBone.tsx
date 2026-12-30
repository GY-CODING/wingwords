import { Box } from '@mui/material';
import React from 'react';
import { WwBone } from '../WwBone';

/** Books of a row: how wide and how tall, in the proportions of the scene. */
const ROWS = [
  [2, 3, 2.4, 8, 2, 2.6, 1.8, 2.2, 8, 1.8, 2.4, 2, 2.6, 8, 2, 1.8, 2.4],
  [8, 2.2, 1.8, 2.6, 2, 8, 1.8, 2.4, 2.2, 2, 2.6, 8, 2.4, 1.8, 2, 2.2],
  [8, 2, 2.4, 1.8, 2.6, 8, 2.2, 1.8, 2.4, 2, 8, 1.8, 2.6, 2.2, 8],
];
const HEIGHTS = [78, 88, 72, 84, 92, 76, 86];

/** The bookcase while its books arrive, in the place of the 3D one. */
export const ShelfBone: React.FC = () => (
  <Box
    aria-busy="true"
    sx={{
      // The 3D one leaves some air around it.
      width: '94%',
      height: '94%',
      m: '3% auto',
      boxSizing: 'border-box',
      display: 'grid',
      gridTemplateRows: '7% repeat(3, minmax(0,1fr))',
      gap: '10px',
      p: '10px',
      borderRadius: '6px',
      background: 'linear-gradient(160deg, #38205c, #24133f)',
    }}
  >
    <span />
    {ROWS.map((row, r) => (
      <Box
        key={r}
        sx={{
          display: 'flex',
          alignItems: 'flex-end',
          gap: '3px',
          px: '1.5%',
          overflow: 'hidden',
          background: 'linear-gradient(180deg, #3b1d78, #160b2b 80%)',
          boxShadow: 'inset 0 2px 0 rgba(192,132,252,.55)',
        }}
      >
        {row.map((width, i) => (
          <WwBone
            key={i}
            r={2}
            h={`${width === 8 ? 80 : HEIGHTS[(i + r * 3) % HEIGHTS.length]}%`}
            sx={{ width: 'auto', flex: `${width} 1 0`, minWidth: 0 }}
          />
        ))}
      </Box>
    ))}
  </Box>
);
