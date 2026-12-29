import { WwStatus } from '@/app/components/ww/WwStatus';
import { WW } from '@/app/components/ww/tokens';
import { Box } from '@mui/material';
import React from 'react';
import { useStatusConfig } from '../../hooks/useStatusConfig';
import { EnrichedItem } from '../listDetail.types';

const oneLine = {
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
} as const;

export const ListBookInfo: React.FC<{ item: EnrichedItem }> = ({ item }) => {
  const statusConfig = useStatusConfig();
  const status = item.status ? statusConfig[item.status] : null;
  return (
    <Box sx={{ pt: 1.75, fontFamily: WW.serif, fontSize: 15, minWidth: 0 }}>
      <Box
        sx={{
          fontSize: 18,
          fontWeight: 600,
          lineHeight: 1.25,
          color: WW.ink,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}
      >
        {item.title || item.id}
      </Box>
      {item.authorName && (
        <Box sx={{ mt: 0.5, color: WW.soft, ...oneLine }}>
          {item.authorName}
        </Box>
      )}
      {item.seriesName && (
        <Box sx={{ color: WW.lilac, ...oneLine }}>{item.seriesName}</Box>
      )}
      {status && item.status && (
        <WwStatus status={item.status} sx={{ mt: 1 }}>
          {status.label}
        </WwStatus>
      )}
    </Box>
  );
};
