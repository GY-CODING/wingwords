'use client';
import { useTranslation } from '@/hooks/useTranslation';
import { Box } from '@mui/material';
import { motion, type MotionValue, useTransform } from 'framer-motion';
import { WW } from '../landingTokens';
import { font, MotionBox } from './sceneKit';

import { type VisualProps, panel } from './reelShared';
import { range } from '@/utils/functions/range';

const BARS = [2, 3, 1, 4, 3, 5, 6, 4, 3, 5, 2, 4];
const Bar = ({
  enter,
  i,
  h,
}: {
  enter: MotionValue<number>;
  i: number;
  h: number;
}) => {
  const scaleY = useTransform(enter, [0.2 + i * 0.04, 0.6 + i * 0.03], [0, 1]);
  return (
    <MotionBox
      style={{ scaleY }}
      sx={{
        flex: 1,
        height: `${(h / 6) * 100}%`,
        transformOrigin: 'bottom',
        borderRadius: '6px 6px 2px 2px',
        background:
          i === 6
            ? `linear-gradient(180deg, ${WW.lilac}, ${WW.purple})`
            : 'rgba(168,85,247,0.32)',
      }}
    />
  );
};

export const StatsVisual = ({ enter }: VisualProps) => {
  const { t } = useTranslation();
  const count = useTransform(enter, [0.1, 0.95], [0, 42]);
  const text = useTransform(count, (v) => String(Math.round(v)));
  const ring = useTransform(enter, [0.3, 1], [-90, 0]);
  return (
    <Box sx={{ ...panel, width: '100%', maxWidth: 560, p: { xs: 2.5, md: 4 } }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        <Box>
          <Box
            sx={{
              fontFamily: font,
              fontWeight: 700,
              fontSize: { xs: 56, md: 84 },
              lineHeight: 1,
              letterSpacing: '-0.04em',
              color: '#fff',
            }}
          >
            <motion.span>{text}</motion.span>
          </Box>
          <Box
            sx={{
              fontFamily: font,
              fontSize: 15,
              color: WW.textMuted,
              mt: 0.5,
            }}
          >
            {t('landing.v2.reel.stats.year')}
          </Box>
        </Box>
        <MotionBox
          style={{ rotate: ring }}
          sx={{
            width: { xs: 74, md: 96 },
            aspectRatio: '1',
            borderRadius: '50%',
            background: `conic-gradient(${WW.purpleLight} 0 42%, ${WW.reading} 0 64%, ${WW.read} 0 82%, ${WW.want} 0 100%)`,
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <Box
            sx={{
              width: '64%',
              aspectRatio: '1',
              borderRadius: '50%',
              background: '#141414',
            }}
          />
        </MotionBox>
      </Box>
      <Box
        sx={{
          mt: { xs: 3, md: 4 },
          height: { xs: 110, md: 150 },
          display: 'flex',
          alignItems: 'flex-end',
          gap: '7px',
        }}
      >
        {range(BARS.length).map((i) => (
          <Bar key={i} enter={enter} i={i} h={BARS[i]} />
        ))}
      </Box>
    </Box>
  );
};

export { PhoneLibrary as DevicesVisual } from './PhoneLibrary';
