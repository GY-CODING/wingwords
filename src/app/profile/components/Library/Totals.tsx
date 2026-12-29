import { WW } from '@/app/components/ww/tokens';
import { Box } from '@mui/material';
import React from 'react';

/** Figures in a sentence: "42 finished, 2 reading, 31 pages a day". */
export const Totals: React.FC<{
  items: { value: number | string; label: string; color?: string }[];
}> = ({ items }) => (
  <Box
    component="p"
    sx={{
      m: 0,
      display: 'flex',
      flexWrap: 'wrap',
      gap: '4px 22px',
      fontFamily: WW.serif,
      fontSize: 17,
      color: WW.mute,
    }}
  >
    {items.map((item) => (
      <span key={item.label}>
        <Box
          component="strong"
          sx={{
            color: item.color ?? WW.ink,
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {item.value}
        </Box>{' '}
        {item.label.toLowerCase()}
      </span>
    ))}
  </Box>
);
