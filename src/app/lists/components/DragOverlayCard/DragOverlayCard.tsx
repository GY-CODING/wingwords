'use client';

import { WwCover } from '@/app/components/ww/WwCover';
import { Box } from '@mui/material';
import React from 'react';
import { ListBookInfo } from '../BookGridCard/ListBookInfo';
import { EnrichedItem } from '../listDetail.types';

export const DragOverlayCard: React.FC<{
  item: EnrichedItem;
  width: number;
}> = ({ item, width }) => (
  <Box
    sx={{
      width,
      pointerEvents: 'none',
      transform: 'rotate(-2deg) scale(1.03)',
    }}
  >
    <Box sx={{ boxShadow: '0 32px 64px rgba(0,0,0,.8)' }}>
      <WwCover src={item.coverUrl} title={item.title} width="100%" />
    </Box>
    <ListBookInfo item={item} />
  </Box>
);
