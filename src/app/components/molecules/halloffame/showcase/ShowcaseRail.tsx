'use client';
import { Box } from '@mui/material';
import { motion, useTransform, type MotionValue } from 'framer-motion';
import React from 'react';
import { GOLD } from './showcaseMath';

interface ShowcaseRailProps {
  total: number;
  shown: number;
  pos: MotionValue<number>;
  onPick: (i: number) => void;
}

/** A notch per book and a ring that slides along with the drag. */
export const ShowcaseRail: React.FC<ShowcaseRailProps> = ({
  total,
  shown,
  pos,
  onPick,
}) => {
  const stepW = 26;
  const ring = useTransform(pos, (p) => {
    const along = ((p % total) + total) % total;
    return Math.min(along, total - 1) * stepW - 1.5;
  });
  return (
    <Box
      sx={{
        position: 'relative',
        width: (total - 1) * stepW + 10,
        height: 20,
      }}
    >
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 9,
          height: 2,
          borderRadius: 2,
          background: 'rgba(255,255,255,0.12)',
        }}
      />
      {Array.from({ length: total }, (_, i) => {
        const on = i === shown;
        return (
          <Box
            key={i}
            component="button"
            aria-label={`${i + 1}`}
            aria-current={on ? 'true' : undefined}
            onClick={() => onPick(i)}
            sx={{
              position: 'absolute',
              left: i * stepW - 7,
              top: -2,
              width: 24,
              height: 24,
              p: 0,
              border: 0,
              background: 'transparent',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              '&::after': {
                content: '""',
                width: on ? 10 : 6,
                height: on ? 10 : 6,
                borderRadius: '50%',
                background: on ? GOLD : 'rgba(255,255,255,0.25)',
                boxShadow: on ? '0 0 12px rgba(251,191,36,0.8)' : 'none',
                transition: 'all 160ms ease',
              },
              '&:hover::after': {
                background: on ? GOLD : 'rgba(255,255,255,0.45)',
              },
            }}
          />
        );
      })}
      <motion.div
        aria-hidden
        style={{
          position: 'absolute',
          top: 3.5,
          left: 0,
          x: ring,
          width: 13,
          height: 13,
          borderRadius: '50%',
          border: '1.5px solid #fde68a',
          boxSizing: 'border-box',
          pointerEvents: 'none',
        }}
      />
    </Box>
  );
};
