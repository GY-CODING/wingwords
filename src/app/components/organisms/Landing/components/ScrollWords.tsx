'use client';
import { useTranslation } from '@/hooks/useTranslation';
import { Box } from '@mui/material';
import { motion, type MotionValue, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { WW } from '../landingTokens';
import {
  display,
  font,
  pinSx,
  sidePad,
  useSceneProgress,
  bigZoom,
} from './sceneKit';
import { range } from '@/utils/functions/range';

const Word = ({
  p,
  range,
  children,
}: {
  p: MotionValue<number>;
  range: [number, number];
  children: string;
}) => {
  const opacity = useTransform(p, range, [0.14, 1]);
  const y = useTransform(p, range, [10, 0]);
  return (
    <motion.span
      style={{ opacity, y, display: 'inline-block', marginRight: '0.26em' }}
    >
      {children}
    </motion.span>
  );
};

/** One sentence that lights up word by word as you scroll, as on gycoding.com. */
export const ScrollWords = () => {
  const { t } = useTranslation();
  const ref = useRef<HTMLElement>(null);
  const { p, reduce } = useSceneProgress(ref);
  const words = t('landing.v2.words.text').split(' ');
  const sub = useTransform(p, [0.8, 0.94], [0, 1]);
  return (
    <Box
      component="section"
      ref={ref}
      sx={{ height: reduce ? 'auto' : { xs: '190svh', md: '230svh' } }}
    >
      <Box
        sx={{
          ...(reduce ? { py: 14 } : pinSx),
          px: sidePad,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          '& > *': bigZoom,
        }}
      >
        <Box
          component="p"
          sx={{
            m: 0,
            maxWidth: 1100,
            ...display,
            color: WW.text,
            fontSize: { xs: 36, sm: 50, md: 'clamp(54px, 5.4vw, 86px)' },
            lineHeight: 1.08,
          }}
        >
          {range(words.length).map((i) => (
            <Word
              key={i}
              p={p}
              range={[
                (i / words.length) * 0.75,
                ((i + 1) / words.length) * 0.75,
              ]}
            >
              {words[i]}
            </Word>
          ))}
        </Box>
        <Box
          component={motion.p}
          style={{ opacity: sub }}
          sx={{
            m: 0,
            mt: 4,
            fontFamily: font,
            fontSize: { xs: 17, md: 21 },
            color: WW.textSoft,
          }}
        >
          {t('landing.v2.words.sub')}
        </Box>
      </Box>
    </Box>
  );
};
