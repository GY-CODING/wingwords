'use client';
import { useBookCovers } from '@/hooks/books/useBookCovers';
import { useTranslation } from '@/hooks/useTranslation';
import { Box } from '@mui/material';
import { useMotionValueEvent } from 'framer-motion';
import { useRef, useState } from 'react';
import { WW } from '../landingTokens';
import { BookLifeStage, FAME_IDS, LIFE_BOOK } from './BookLifeStage';
import {
  display,
  font,
  Layers,
  pinSx,
  SceneIndex,
  useSceneProgress,
  jumpTo,
  sidePad,
  bigZoom,
} from './sceneKit';

const BEATS = ['save', 'track', 'rate', 'fame'] as const;
const IDS = [LIFE_BOOK.id, ...FAME_IDS];

const Caption = ({ beat }: { beat: string }) => {
  const { t } = useTranslation();
  return (
    <Box>
      <Box
        component="h3"
        sx={{
          m: 0,
          ...display,
          color: WW.text,
          fontSize: { xs: 30, md: 'clamp(40px, 4.2vw, 64px)' },
          lineHeight: 1.05,
          pb: '0.1em',
        }}
      >
        {t(`landing.v2.life.${beat}.title`)}
      </Box>
      <Box
        component="p"
        sx={{
          m: 0,
          mt: { xs: 1, md: 2 },
          maxWidth: 440,
          fontFamily: font,
          fontSize: { xs: 16, md: 20 },
          lineHeight: 1.55,
          color: WW.textSoft,
        }}
      >
        {t(`landing.v2.life.${beat}.text`)}
      </Box>
    </Box>
  );
};

/** "How it works", told only with the scroll: one pinned stage, four beats. */
// Where each chapter has finished building, as a share of the scene's scroll.
const STOPS = [0.1, 0.4, 0.66, 0.97];

export const BookLife = () => {
  const { t } = useTranslation();
  const ref = useRef<HTMLElement>(null);
  const covers = useBookCovers(IDS);
  const { p, reduce } = useSceneProgress(ref);
  const [beat, setBeat] = useState(reduce ? 3 : 0);
  useMotionValueEvent(p, 'change', (v) =>
    setBeat(Math.min(3, Math.floor(v * 4)))
  );
  const labels = BEATS.map((b) => t(`landing.v2.life.${b}.title`));

  return (
    <Box
      component="section"
      id="how-it-works"
      ref={ref}
      aria-label={t('landing.v2.life.label')}
      sx={{
        height: reduce ? 'auto' : { xs: '430svh', md: '480svh' },
        scrollMarginTop: 80,
      }}
    >
      <Box
        sx={{
          ...(reduce ? { py: 10, minHeight: '100svh' } : pinSx),
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            md: 'minmax(0, calc(500px * var(--ww-z, 1))) minmax(0, calc(680px * var(--ww-z, 1)))',
          },
          justifyContent: { md: 'center' },
          gridTemplateRows: {
            xs: 'minmax(0, 1fr) auto auto',
            md: 'minmax(0, 1fr) auto',
          },
          columnGap: { md: 4, lg: 6 },
          px: sidePad,
          pb: { xs: 2.5, md: 4 },
        }}
      >
        <Box
          sx={{
            gridColumn: { md: 1 },
            gridRow: { xs: 2, md: 1 },
            alignSelf: 'center',
            pt: { xs: 1, md: 0 },
            minHeight: { xs: 150, md: 0 },
            ...bigZoom,
          }}
        >
          {reduce ? (
            <Box sx={{ display: 'grid', gap: 4 }}>
              {BEATS.map((b) => (
                <Caption key={b} beat={b} />
              ))}
            </Box>
          ) : (
            <Layers
              active={beat}
              items={BEATS.map((b) => (
                <Caption key={b} beat={b} />
              ))}
            />
          )}
        </Box>
        <Box
          sx={{ gridColumn: { md: 2 }, gridRow: 1, minHeight: 0, ...bigZoom }}
        >
          <BookLifeStage p={p} beat={beat} covers={covers} />
        </Box>
        <Box
          sx={{
            gridColumn: { md: '1 / -1' },
            gridRow: { xs: 3, md: 2 },
            display: reduce ? 'none' : 'block',
            ...bigZoom,
          }}
        >
          <SceneIndex
            labels={labels}
            active={beat}
            p={p}
            onSelect={(i) => jumpTo(ref.current, STOPS[i])}
          />
        </Box>
      </Box>
    </Box>
  );
};
