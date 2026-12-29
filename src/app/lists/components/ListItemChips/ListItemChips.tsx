import { lora } from '@/utils/fonts/fonts';
import { Box, Chip, Typography } from '@mui/material';
import React from 'react';

interface StatusInfo {
  label: string;
  bg: string;
  color: string;
}

/** Reading status in the cover's top-right corner. */
export function ListItemStatusChip({
  statusInfo,
}: Readonly<{ statusInfo: StatusInfo | null }>) {
  if (!statusInfo) return null;
  return (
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
          letterSpacing: '0.05em',
          border: `1px solid ${statusInfo.color}`,
          '& .MuiChip-label': { px: 1.25 },
        }}
      />
    </Box>
  );
}

/** Author line and series chip under the title. */
export function ListItemByline({
  authorName,
  seriesName,
}: Readonly<{ authorName: string; seriesName: string | null }>) {
  return (
    <>
      {authorName && (
        <Typography
          sx={{
            fontFamily: lora.style.fontFamily,
            fontSize: '0.8rem',
            fontWeight: 500,
            color: 'rgba(255,255,255,0.6)',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {authorName}
        </Typography>
      )}
      {seriesName && (
        <Chip
          label={seriesName}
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
    </>
  );
}
