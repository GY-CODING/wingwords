'use client';
import { useBookCovers } from '@/hooks/books/useBookCovers';
import { Box } from '@mui/material';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { BOTTOM_NAV_HEIGHT } from '@/app/ClientLayout/components/MobileBottomNav/MobileBottomNav.constants';
import { LANDING_BOOK_IDS, LANDING_BOOKS } from '../landingBooks';
import { LandingShelf } from './LandingShelf';
import { HEADER_HEIGHT_VAR } from '@/utils/layout/bigScreen';
import { LandingSignIn } from './LandingSignIn';
import { bigZoom } from './sceneKit';

const shuffled = <T,>(items: T[]): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

const HEADER = { xs: 56 };

/** Full screen, as the iPad login: the shelf on the left (on top on phones) and the
 *  sign-in on the same card as the iPad to the right. */
export const LandingHero = () => {
  const covers = useBookCovers(LANDING_BOOK_IDS);
  const [books, setBooks] = useState(LANDING_BOOKS);
  // A different mix every visit, as on iOS. After mount, so the server HTML matches.
  useEffect(() => setBooks(shuffled(LANDING_BOOKS)), []);

  const ref = useRef<HTMLElement>(null);
  const reduce = !!useReducedMotion();
  // Leaving the hero: the shelf leans in and the card lifts away, scrubbed by the scroll.
  const { scrollYProgress: out } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });
  const shelfScale = useTransform(out, [0, 1], [1, reduce ? 1 : 1.14]);
  const shelfY = useTransform(out, [0, 1], ['0%', reduce ? '0%' : '10%']);
  const cardY = useTransform(out, [0, 1], [0, reduce ? 0 : -140]);
  const cardOpacity = useTransform(out, [0, 0.65], [1, reduce ? 1 : 0]);
  const fade = {
    xs: 'linear-gradient(to bottom, #000 0%, #000 20%, transparent 52%)',
    md: 'linear-gradient(to right, #000 0%, #000 62%, transparent 100%)',
  };

  return (
    <Box
      component="section"
      ref={ref}
      sx={{
        position: 'relative',
        height: {
          xs: `calc(100svh - ${HEADER.xs}px - ${BOTTOM_NAV_HEIGHT}px)`,
          md: `calc(100svh - ${HEADER_HEIGHT_VAR})`,
        },
        minHeight: { xs: 620, md: 640 },
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', md: '54% 46%' },
        gridTemplateRows: { xs: '1fr auto', md: '1fr' },
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          position: 'relative',
          gridRow: { xs: '1 / 3', md: 'auto' },
          gridColumn: '1',
          maskImage: fade,
          WebkitMaskImage: fade,
        }}
      >
        <Box
          component={motion.div}
          style={{ scale: shelfScale, y: shelfY }}
          sx={{ position: 'absolute', inset: 0 }}
        >
          <LandingShelf books={books} covers={covers} />
        </Box>
      </Box>

      <Box
        sx={{
          position: 'relative',
          gridRow: { xs: '2', md: 'auto' },
          gridColumn: { xs: '1', md: '2' },
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          px: { xs: 3, md: 5 },
          pb: { xs: 4, md: 0 },
        }}
      >
        <Box
          component={motion.div}
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          sx={{ width: '100%', maxWidth: { xs: 420, md: 440 }, ...bigZoom }}
        >
          <Box
            component={motion.div}
            style={{ y: cardY, opacity: cardOpacity }}
            sx={{ position: 'relative' }}
          >
            <Box
              sx={{
                position: 'relative',
                px: { xs: 0, md: 5 },
                py: { xs: 0, md: 6 },
                borderRadius: { md: '28px' },
                // The iPad card: faint white fill, an edge that catches the light on top
                // and a purple glow underneath. Static, no shine.
                background: {
                  md: 'linear-gradient(135deg, rgba(255,255,255,0.07), rgba(255,255,255,0.02) 50%, rgba(147,51,234,0.07)) padding-box, linear-gradient(#0A0A0A, #0A0A0A) padding-box, linear-gradient(135deg, rgba(255,255,255,0.32), rgba(192,132,252,0.22) 35%, rgba(255,255,255,0.04) 65%, rgba(147,51,234,0.3)) border-box',
                },
                border: { md: '1px solid transparent' },
                boxShadow: {
                  md: '0 18px 80px -10px rgba(147,51,234,0.35), 0 10px 40px rgba(0,0,0,0.5)',
                },
                '&::before': {
                  content: '""',
                  display: { xs: 'none', md: 'block' },
                  position: 'absolute',
                  top: -1,
                  left: 40,
                  right: 40,
                  height: '1px',
                  background:
                    'linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)',
                },
              }}
            >
              <LandingSignIn size="lg" />
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
