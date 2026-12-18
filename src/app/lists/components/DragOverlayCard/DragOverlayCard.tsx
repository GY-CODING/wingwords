'use client';

import React from 'react';
import { Box, Chip, Typography } from '@mui/material';
import Image from 'next/image';
import { lora } from '@/utils/fonts/fonts';
import { useStatusConfig } from '../../hooks/useStatusConfig';
import { EnrichedItem } from '../listDetail.types';

export const DragOverlayCard: React.FC<{
  item: EnrichedItem;
  width: number;
}> = ({ item, width }) => {
  const STATUS_CONFIG = useStatusConfig();
  const statusInfo = item.status ? STATUS_CONFIG[item.status] : null;
  return (
    <Box
      sx={{
        width,
        borderRadius: '16px',
        overflow: 'hidden',
        border: '1px solid rgba(168,85,247,0.5)',
        background: 'rgba(168,85,247,0.06)',
        boxShadow: '0 16px 48px rgba(0,0,0,0.7)',
        pointerEvents: 'none',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {statusInfo && (
        <Box sx={{ position: 'absolute', top: 8, right: 8, zIndex: 3 }}>
          <Chip
            label={statusInfo.label}
            size="small"
            sx={{
              height: 22,
              background: statusInfo.bg,
              color: '#fff',
              fontFamily: lora.style.fontFamily,
              fontWeight: 700,
              fontSize: '0.65rem',
              border: `1px solid ${statusInfo.color}`,
              '& .MuiChip-label': { px: 1.25 },
            }}
          />
        </Box>
      )}
      <Box sx={{ position: 'relative', width: '100%', paddingTop: '150%' }}>
        <Image
          src={item.coverUrl}
          alt={item.title}
          fill
          style={{ objectFit: 'cover' }}
          sizes="20vw"
          unoptimized
        />
      </Box>
      <Box
        sx={{
          p: '14px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
        }}
      >
        <Typography
          sx={{
            fontFamily: lora.style.fontFamily,
            fontWeight: 800,
            fontSize: '0.95rem',
            color: '#fff',
            lineHeight: 1.3,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {item.title || item.id}
        </Typography>
        {item.authorName && (
          <Typography
            sx={{
              fontFamily: lora.style.fontFamily,
              fontSize: '0.8rem',
              color: 'rgba(255,255,255,0.6)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {item.authorName}
          </Typography>
        )}
        {item.seriesName && (
          <Chip
            label={item.seriesName}
            size="small"
            sx={{
              alignSelf: 'flex-start',
              mt: 0.5,
              height: 22,
              fontFamily: lora.style.fontFamily,
              fontSize: '0.65rem',
              fontWeight: 600,
              background: 'rgba(168,85,247,0.12)',
              color: '#c084fc',
              border: '1px solid rgba(168,85,247,0.28)',
              '& .MuiChip-label': { px: 1.25 },
            }}
          />
        )}
      </Box>
    </Box>
  );
};
