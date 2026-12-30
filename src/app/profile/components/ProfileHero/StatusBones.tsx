import { WwBone } from '@/app/components/ww/WwBone';
import { WW_STATUS } from '@/app/components/ww/tokens';
import { Box } from '@mui/material';
import React from 'react';

const COLORS = [
  WW_STATUS.WANT_TO_READ,
  WW_STATUS.READING,
  WW_STATUS.READ,
  WW_STATUS.NOT_FINISHED,
];

/** The four counters while the library is counted, each in its colour. */
export const StatusBones: React.FC = () => (
  <Box
    sx={{
      display: 'grid',
      gridTemplateColumns: 'repeat(4, minmax(0,1fr))',
      gap: 1,
      mt: 3.5,
    }}
  >
    {COLORS.map((color) => (
      <WwBone key={color} h={91} r={16} sx={{ background: `${color}24` }} />
    ))}
  </Box>
);
