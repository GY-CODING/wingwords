import { cardSx, displaySx, WW } from '@/app/components/ww/tokens';
import { Box, SxProps, Theme } from '@mui/material';
import React from 'react';

interface StatPanelProps {
  title: string;
  children: React.ReactNode;
  sx?: SxProps<Theme>;
}

export const StatPanel: React.FC<StatPanelProps> = ({
  title,
  children,
  sx,
}) => (
  <Box
    sx={[
      {
        ...cardSx,
        p: { xs: 2.5, md: 4 },
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
      },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    <Box
      component="h3"
      sx={{ ...displaySx, fontSize: { xs: 22, md: 26 }, lineHeight: 1.15 }}
    >
      {title}
    </Box>
    {children}
  </Box>
);

export const statTextSx = {
  m: 0,
  fontFamily: WW.serif,
  fontSize: 16,
  lineHeight: 1.5,
  color: WW.soft,
} as const;
