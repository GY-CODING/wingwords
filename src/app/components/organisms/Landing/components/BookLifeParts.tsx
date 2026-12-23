'use client';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import { Box } from '@mui/material';
import { type MotionValue, useTransform } from 'framer-motion';
import { landingBook } from '../landingBooks';
import { WW } from '../landingTokens';
import { LandingCover } from './LandingCover';
import { MotionBox } from './sceneKit';

export const LifeStar = ({ p, i }: { p: MotionValue<number>; i: number }) => {
  const at = 0.53 + i * 0.035;
  const opacity = useTransform(p, [at, at + 0.03], [0, 1]);
  const scale = useTransform(p, [at, at + 0.03], [0.3, 1]);
  return (
    <Box
      sx={{
        position: 'relative',
        width: { xs: 22, md: 30 },
        height: { xs: 22, md: 30 },
      }}
    >
      <StarRoundedIcon
        sx={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          color: 'rgba(255,255,255,0.12)',
        }}
      />
      <MotionBox
        style={{ opacity, scale }}
        sx={{
          position: 'absolute',
          inset: 0,
          clipPath: i === 4 ? 'inset(0 50% 0 0)' : 'none',
        }}
      >
        <StarRoundedIcon
          sx={{
            width: '100%',
            height: '100%',
            color: WW.purpleLight,
            filter: 'drop-shadow(0 0 8px rgba(168,85,247,0.7))',
          }}
        />
      </MotionBox>
    </Box>
  );
};

export const FameCover = ({
  p,
  k,
  id,
  url,
}: {
  p: MotionValue<number>;
  k: number;
  id: string;
  url?: string;
}) => {
  const x = useTransform(
    p,
    [0.74, 0.87],
    [`${k * 56 + Math.sign(k) * 240}%`, `${k * 56}%`]
  );
  const opacity = useTransform(p, [0.74, 0.8], [0, 1]);
  const rotate = useTransform(p, [0.74, 0.87], [Math.sign(k) * 24, k * 4]);
  return (
    <MotionBox
      style={{ x, opacity, rotate, scale: Math.abs(k) === 2 ? 0.7 : 0.84 }}
      sx={{ position: 'absolute', inset: 0, zIndex: 2 - Math.abs(k) }}
    >
      <LandingCover book={landingBook(id)} url={url} width="100%" />
    </MotionBox>
  );
};
