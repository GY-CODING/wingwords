'use client';
import { useBookCovers } from '@/hooks/books/useBookCovers';
import { useTranslation } from '@/hooks/useTranslation';
import { Box } from '@mui/material';
import {
  type MotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { useRef } from 'react';
import { LANDING_BOOK_IDS, LANDING_BOOKS } from '../landingBooks';
import { WW } from '../landingTokens';
import { LandingCover } from './LandingCover';
import { LandingSignIn } from './LandingSignIn';
import { display, MotionBox, bigZoom } from './sceneKit';
import { SHEET } from './ScrollTutorial';
import { range } from '@/utils/functions/range';

const ROWS = [
  { from: '0%', to: '-28%', start: 0 },
  { from: '-30%', to: '-4%', start: 9 },
  { from: '-8%', to: '-34%', start: 18 },
];

const Row = ({
  p,
  row,
  covers,
}: {
  p: MotionValue<number>;
  row: (typeof ROWS)[number];
  covers: Record<string, string>;
}) => {
  const reduce = useReducedMotion();
  const x = useTransform(
    p,
    [0, 1],
    reduce ? [row.from, row.from] : [row.from, row.to]
  );
  const books = Array.from(
    { length: 36 },
    (_, i) => LANDING_BOOKS[(row.start + i) % LANDING_BOOKS.length]
  );
  return (
    <MotionBox
      style={{ x }}
      sx={{ display: 'flex', gap: { xs: 1.5, md: 2.5 }, width: 'max-content' }}
    >
      {range(books.length).map((i) => (
        <LandingCover
          key={i}
          book={books[i]}
          url={covers[books[i].id]}
          width={{ xs: 84, md: 'clamp(110px, 9vw, 150px)' }}
          glow={false}
        />
      ))}
    </MotionBox>
  );
};

/** Last screen: the shelves slide past each other as you arrive, and the sign-in waits on top. */
export const LandingFinalCta = () => {
  const { t } = useTranslation();
  const ref = useRef<HTMLElement>(null);
  const covers = useBookCovers(LANDING_BOOK_IDS);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  return (
    <Box
      component="section"
      ref={ref}
      sx={{
        position: 'relative',
        zIndex: 2,
        background: SHEET,
        overflow: 'hidden',
        py: { xs: 10, md: 14 },
      }}
    >
      <Box
        aria-hidden
        sx={{
          display: 'grid',
          gap: { xs: 1.5, md: 2.5 },
          opacity: 0.55,
          transform: 'rotate(-4deg) scale(1.08)',
          ...bigZoom,
          maskImage:
            'linear-gradient(180deg, transparent, #000 18%, #000 82%, transparent)',
          WebkitMaskImage:
            'linear-gradient(180deg, transparent, #000 18%, #000 82%, transparent)',
        }}
      >
        {ROWS.map((r) => (
          <Row key={r.start} p={scrollYProgress} row={r} covers={covers} />
        ))}
      </Box>
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          px: 2.5,
          background: `linear-gradient(90deg, ${SHEET}00, ${SHEET}e6 30%, ${SHEET}e6 70%, ${SHEET}00)`,
        }}
      >
        <Box
          sx={{ width: '100%', maxWidth: 520, textAlign: 'center', ...bigZoom }}
        >
          <Box
            component="h2"
            sx={{
              m: 0,
              mb: 4,
              ...display,
              color: WW.text,
              fontSize: { xs: 34, md: 54 },
              lineHeight: 1.05,
              pb: '0.1em',
            }}
          >
            {t('landing.v2.cta.title')}
          </Box>
          <LandingSignIn size="md" />
        </Box>
      </Box>
    </Box>
  );
};
