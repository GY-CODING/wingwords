'use client';

import {
  LANDING_BOOK_IDS,
  LANDING_BOOKS,
} from '@/app/components/organisms/Landing/landingBooks';
import { WwCover } from '@/app/components/ww/WwCover';
import { WW } from '@/app/components/ww/tokens';
import { useBookCovers } from '@/hooks/books/useBookCovers';
import { Box } from '@mui/material';
import Link from 'next/link';
import React from 'react';

const half = Math.ceil(LANDING_BOOKS.length / 2);
const ROWS = [LANDING_BOOKS.slice(0, half), LANDING_BOOKS.slice(half)];
const drift = {
  '@keyframes wall-drift': { to: { transform: 'translate3d(-50%,0,0)' } },
} as const;

/** Before searching: two shelves of well-known books gliding past, each one a way in. */
export const CoverWall: React.FC<{ label: string }> = ({ label }) => {
  const covers = useBookCovers(LANDING_BOOK_IDS);
  return (
    <Box
      component="nav"
      aria-label={label}
      sx={{
        ...drift,
        width: '100%',
        overflow: 'hidden',
        perspective: '1400px',
        py: { xs: 3, md: 5 },
        maskImage:
          'linear-gradient(90deg, transparent, #000 14%, #000 86%, transparent)',
      }}
    >
      <Box
        sx={{
          display: 'grid',
          gap: { xs: 2, md: 3 },
          transform: 'rotateX(16deg)',
          transformOrigin: '50% 0',
        }}
      >
        {ROWS.map((row, r) => (
          <Box
            key={r}
            sx={{
              display: 'flex',
              width: 'max-content',
              animation: `wall-drift ${row.length * 7}s linear infinite`,
              animationDirection: r ? 'reverse' : 'normal',
              'nav:hover &, nav:focus-within &': {
                animationPlayState: 'paused',
              },
              '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
            }}
          >
            {[0, 1].map((copy) =>
              row.map((book) => (
                <Box
                  key={`${copy}-${book.id}`}
                  component={Link}
                  href={`/books/${book.id}`}
                  prefetch={false}
                  // The second copy only closes the loop.
                  aria-hidden={copy === 1 || undefined}
                  tabIndex={copy ? -1 : undefined}
                  aria-label={`${book.title}, ${book.author}`}
                  sx={{
                    width: { xs: 104, md: 148 },
                    mr: { xs: 2, md: 3 },
                    flexShrink: 0,
                    borderRadius: '6px',
                    boxShadow: '0 18px 36px rgba(0,0,0,.5)',
                    transition: `transform .25s ${WW.ease}`,
                    '&:focus-visible': {
                      outline: `2px solid ${WW.lilac}`,
                      outlineOffset: '4px',
                    },
                    '@media (hover:hover) and (pointer:fine)': {
                      '&:hover': { transform: 'translateY(-8px) scale(1.05)' },
                    },
                  }}
                >
                  <WwCover
                    src={covers[book.id]}
                    title={book.title}
                    color={book.from}
                    width="100%"
                  />
                </Box>
              ))
            )}
          </Box>
        ))}
      </Box>
    </Box>
  );
};
