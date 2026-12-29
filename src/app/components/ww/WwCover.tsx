import { Box, SxProps, Theme } from '@mui/material';
import React from 'react';
import { WW } from './tokens';

interface WwCoverProps {
  src?: string | null;
  title: string;
  color?: string;
  width?: number | string;
  radius?: number;
  sx?: SxProps<Theme>;
}

/** A cover with its spine shadow; without an image it shows the title on the cover colour. */
export const WwCover: React.FC<WwCoverProps> = ({
  src,
  title,
  color = '#2A2233',
  width = 64,
  radius = 5,
  sx,
}) => (
  <Box
    sx={[
      {
        position: 'relative',
        width,
        aspectRatio: '2 / 3',
        flexShrink: 0,
        borderRadius: `${radius}px`,
        background: color,
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'flex-end',
        '&::after': {
          content: '""',
          position: 'absolute',
          inset: 0,
          boxShadow: 'inset -3px 0 0 rgba(0,0,0,.25)',
          pointerEvents: 'none',
        },
      },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    {src ? (
      <Box
        component="img"
        src={src}
        alt=""
        loading="lazy"
        sx={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          display: 'block',
        }}
      />
    ) : (
      <Box
        component="span"
        sx={{ p: '6px', font: `600 11px/1.15 ${WW.serif}`, color: '#fff' }}
      >
        {title}
      </Box>
    )}
  </Box>
);
