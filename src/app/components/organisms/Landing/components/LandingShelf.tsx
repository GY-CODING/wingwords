'use client';
import { keyframes } from '@mui/system';
import { Box } from '@mui/material';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { LandingBook } from '../landingBooks';
import { LandingCover } from './LandingCover';
import { range } from '@/utils/functions/range';

// Each column holds its books twice and moves by exactly one copy (-50%), so the
// loop lands where it began. The gap lives in each cover's margin, not in `gap`,
// so both halves measure the same and nothing jumps at the wrap.
const up = keyframes`from { transform: translate3d(0, 0, 0); } to { transform: translate3d(0, -50%, 0); }`;
const down = keyframes`from { transform: translate3d(0, -50%, 0); } to { transform: translate3d(0, 0, 0); }`;

const COLUMNS = 9;
const PER_COLUMN = 7;
const PERIODS = [64, 52, 60, 56, 70, 54, 62, 58, 66];

interface LandingShelfProps {
  books: LandingBook[];
  covers: Record<string, string>;
}

/** Tilted columns of covers drifting up and down, each at its own speed. One layer:
 *  nothing passes behind anything. Paused off screen and with reduced motion. */
export const LandingShelf = ({ books, covers }: LandingShelfProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(node);
    return () => io.disconnect();
  }, []);

  const columns = useMemo(
    () =>
      Array.from({ length: COLUMNS }, (_, c) =>
        Array.from(
          { length: PER_COLUMN },
          (_, k) => books[(c * PER_COLUMN + k * 3 + c) % books.length]
        )
      ),
    [books]
  );

  return (
    <Box
      ref={ref}
      aria-hidden
      sx={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        '--w': { xs: '104px', sm: '128px', md: 'clamp(110px, 9vw, 158px)' },
        '--gap': { xs: '12px', md: '16px' },
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          left: '50%',
          top: '50%',
          display: 'flex',
          gap: 'var(--gap)',
          transform: 'translate(-50%, -50%) rotate(-8deg)',
        }}
      >
        {range(columns.length).map((c) => (
          <Box
            key={c}
            sx={{
              width: 'var(--w)',
              height: '150vh',
              overflow: 'visible',
              mt: `${-((c * 37) % 100)}px`,
            }}
          >
            <Box
              sx={{
                animation: `${c % 2 ? down : up} ${PERIODS[c]}s linear infinite`,
                animationPlayState: visible ? 'running' : 'paused',
                willChange: 'transform',
                '@media (prefers-reduced-motion: reduce)': {
                  animation: 'none',
                },
              }}
            >
              {range(PER_COLUMN * 2).map((k) => {
                // The column twice, so the loop has no visible seam.
                const book = columns[c][k % PER_COLUMN];
                return (
                  <Box key={k} sx={{ mb: 'var(--gap)' }}>
                    <LandingCover
                      book={book}
                      url={covers[book.id]}
                      width="var(--w)"
                    />
                  </Box>
                );
              })}
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
};
