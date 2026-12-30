import { Box, SxProps, Theme } from '@mui/material';
import React from 'react';
import { WW } from './tokens';

const TONES = [
  '#C084FC',
  '#7DD3FC',
  '#FCA5A5',
  '#86EFAC',
  '#FDBA74',
  '#F9A8D4',
];

export function avatarTone(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return TONES[h % TONES.length];
}

interface WwAvatarProps {
  name: string;
  src?: string | null;
  size?: number;
  ring?: boolean;
  sx?: SxProps<Theme>;
}

export const WwAvatar: React.FC<WwAvatarProps> = ({
  name,
  src,
  size = 48,
  ring,
  sx,
}) => (
  <Box
    aria-hidden="true"
    sx={[
      {
        width: size,
        height: size,
        flexShrink: 0,
        borderRadius: '50%',
        overflow: 'hidden',
        background: avatarTone(name || '?'),
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: WW.serif,
        fontWeight: 600,
        fontSize: size * 0.4,
        color: WW.bg,
        boxShadow: ring
          ? `0 0 0 3px ${WW.bg}, 0 0 0 5px ${WW.purple}, 0 0 ${size * 0.3}px rgba(147,51,234,.5)`
          : 'none',
      },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  >
    {src ? (
      <Box
        component="img"
        src={src}
        alt=""
        sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
    ) : (
      (name || '?').trim().charAt(0).toUpperCase()
    )}
  </Box>
);
