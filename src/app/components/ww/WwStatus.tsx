import { Box, SxProps, Theme } from '@mui/material';
import React from 'react';
import { WW, WW_STATUS } from './tokens';

interface WwStatusProps {
  status: string;
  children: React.ReactNode;
  sx?: SxProps<Theme>;
}

/** The reading status in its own colour. */
export const WwStatus: React.FC<WwStatusProps> = ({ status, children, sx }) => {
  const color = WW_STATUS[status] ?? WW.soft;
  return (
    <Box
      component="span"
      sx={[
        {
          display: 'inline-block',
          px: 1.25,
          py: '3px',
          borderRadius: '8px',
          fontFamily: WW.serif,
          fontSize: 14,
          fontWeight: 600,
          lineHeight: 1.4,
          color,
          background: `${color}24`,
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {children}
    </Box>
  );
};
