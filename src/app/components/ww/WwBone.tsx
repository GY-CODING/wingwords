import { Box, SxProps, Theme } from '@mui/material';
import React from 'react';

interface WwBoneProps {
  w?: number | string;
  h?: number | string;
  /** Corner radius in px; `50%` for a circle. */
  r?: number | string;
  sx?: SxProps<Theme>;
}

/** For a piece on top of another one: nothing shows through. */
export const SOLID_BONE = {
  background: 'linear-gradient(160deg, #46246f, #241a45)',
  boxShadow: '-6px 0 18px rgba(0,0,0,.35)',
} as const;

/** A piece of a page that is on its way: violet, with a light crossing it. */
export const WwBone: React.FC<WwBoneProps> = ({ w = '100%', h, r = 8, sx }) => (
  <Box
    component="span"
    aria-hidden="true"
    sx={[
      {
        display: 'block',
        position: 'relative',
        overflow: 'hidden',
        flexShrink: 0,
        maxWidth: '100%',
        width: w,
        height: h,
        borderRadius: typeof r === 'number' ? `${r}px` : r,
        background:
          'linear-gradient(160deg, rgba(168,85,247,.24), rgba(129,140,248,.13))',
        '&::after': {
          content: '""',
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(100deg, transparent 20%, rgba(233,213,255,.16) 50%, transparent 80%)',
          transform: 'translateX(-100%)',
          animation: 'wwShine 1.6s ease-in-out infinite',
        },
        '@media (prefers-reduced-motion: reduce)': {
          '&::after': { animation: 'none' },
        },
      },
      ...(Array.isArray(sx) ? sx : [sx]),
    ]}
  />
);

/** Lines of text; the last one is shorter, as in a paragraph. */
export const WwBoneLines: React.FC<{
  lines: number;
  h?: number;
  gap?: number;
  sx?: SxProps<Theme>;
}> = ({ lines, h = 16, gap = 1.25, sx }) => (
  <Box sx={[{ display: 'grid', gap }, ...(Array.isArray(sx) ? sx : [sx])]}>
    {Array.from({ length: lines }, (_, i) => (
      <WwBone key={i} h={h} w={i === lines - 1 && lines > 1 ? '62%' : '100%'} />
    ))}
  </Box>
);
