import { Box, SxProps, Theme } from '@mui/material';
import React from 'react';
import { WwBone } from '../WwBone';

/** Books of a grid: cover, title and author. Takes the grid of the real one. */
export const CoverBones: React.FC<{
  count: number;
  gridSx: SxProps<Theme>;
}> = ({ count, gridSx }) => (
  <Box aria-busy="true" sx={gridSx}>
    {Array.from({ length: count }, (_, i) => (
      <Box key={i} sx={{ minWidth: 0 }}>
        <WwBone r={6} sx={{ aspectRatio: '2 / 3' }} />
        <WwBone h={17} w={i % 3 ? '82%' : '64%'} sx={{ mt: 1.75 }} />
        <WwBone h={14} w={i % 2 ? '46%' : '56%'} sx={{ mt: 1 }} />
      </Box>
    ))}
  </Box>
);
