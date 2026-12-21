'use client';
import { lora } from '@/utils/fonts/fonts';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import { Box, IconButton, Typography, useMediaQuery } from '@mui/material';
import { useRouter } from 'next/navigation';
import React from 'react';
import RatingStars from '../../atoms/RatingStars/RatingStars';
import { ShowcaseBook } from './showcase/ShowcaseBook';
import { ShowcaseRail } from './showcase/ShowcaseRail';
import { GOLD, type ShowcaseItem } from './showcase/showcaseMath';
import { useShowcase } from './showcase/useShowcase';

interface HallOfFameCarouselProps {
  books: ShowcaseItem[];
  currentIndex: number;
  setCurrentIndex: (i: number) => void;
}

const arrowSx = {
  width: 44,
  height: 44,
  background: 'rgba(255,255,255,0.05)',
  border: '1px solid rgba(255,255,255,0.08)',
  color: 'rgba(255,255,255,0.6)',
  borderRadius: '14px',
  '&:hover': {
    background: 'rgba(245,158,11,0.12)',
    borderColor: 'rgba(245,158,11,0.35)',
    color: '#f59e0b',
  },
  transition: 'background 0.2s ease, color 0.2s ease, border-color 0.2s ease',
};

/**
 * The Hall of Fame as a showcase: solid books in an arc that follow the
 * finger or the mouse, glide on and settle on the nearest one.
 * The iOS app does the same in `HallOfFameShowcase.swift`.
 */
export const HallOfFameCarousel: React.FC<HallOfFameCarouselProps> = ({
  books,
  currentIndex,
  setCurrentIndex,
}) => {
  const router = useRouter();
  const small = useMediaQuery('(max-width:600px)');
  const total = books.length;
  const coverW = small ? 132 : 164;

  const { pos, spin, still, shown, frac, step, handlers } = useShowcase({
    total,
    gap: coverW * 0.95,
    currentIndex,
    setCurrentIndex,
    onOpen: (i) => router.push(`/books/${books[i].id}`),
  });

  const current = books[shown];
  const settled = Math.max(0, 1 - frac * 2.4);

  return (
    <Box
      sx={{
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2,
      }}
    >
      <Box
        role="group"
        aria-roledescription="carousel"
        aria-label={current?.title}
        tabIndex={0}
        {...handlers}
        sx={{
          position: 'relative',
          width: '100%',
          height: coverW * 1.5 + 80,
          overflow: 'hidden',
          perspective: `${coverW * 7.5}px`,
          perspectiveOrigin: '50% 42%',
          cursor: 'grab',
          touchAction: 'pan-y',
          userSelect: 'none',
          outline: 'none',
          borderRadius: '20px',
          '&:active': { cursor: 'grabbing' },
          '&:focus-visible': { boxShadow: `0 0 0 2px ${GOLD}66` },
        }}
      >
        <Box
          aria-hidden
          sx={{
            position: 'absolute',
            left: '8%',
            right: '8%',
            top: `calc(50% - 10px + ${coverW * 0.75 + 22}px)`,
            height: 34,
            borderTop: '1px solid rgba(251,191,36,0.25)',
            background:
              'radial-gradient(ellipse 50% 100% at 50% 0%, rgba(251,191,36,0.18), transparent 70%)',
          }}
        />
        {books.map((book, i) => (
          <ShowcaseBook
            key={book.id}
            book={book}
            index={i}
            total={total}
            pos={pos}
            spin={spin}
            coverW={coverW}
            still={still}
            isCenter={i === shown}
          />
        ))}
      </Box>

      <Box
        aria-live="polite"
        sx={{
          textAlign: 'center',
          px: 4,
          minHeight: 92,
          opacity: settled,
          transform: `translateY(${(1 - settled) * 8}px)`,
        }}
      >
        <Typography
          sx={{
            color: GOLD,
            fontFamily: lora.style.fontFamily,
            fontWeight: 700,
            fontSize: '1.3rem',
            lineHeight: 1.3,
          }}
        >
          {current?.title}
        </Typography>
        {current?.author?.name && (
          <Typography
            sx={{
              fontFamily: lora.style.fontFamily,
              fontSize: 13,
              color: 'rgba(255,255,255,0.5)',
            }}
          >
            {current.author.name}
          </Typography>
        )}
        {!!current?.rating && (
          <Box
            sx={{ display: 'flex', justifyContent: 'center', mt: 0.75 }}
            aria-label={`${current.rating} / 5`}
          >
            <RatingStars rating={current.rating} size="small" disabled />
          </Box>
        )}
      </Box>

      {total > 1 && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <IconButton
            onClick={() => step(-1)}
            aria-label="Previous book"
            sx={arrowSx}
          >
            <ChevronLeftIcon sx={{ fontSize: 20 }} />
          </IconButton>
          {total <= 12 ? (
            <ShowcaseRail
              total={total}
              shown={shown}
              pos={pos}
              onPick={setCurrentIndex}
            />
          ) : (
            <Typography
              sx={{
                fontFamily: lora.style.fontFamily,
                fontSize: '12px',
                color: 'rgba(255,255,255,0.3)',
              }}
            >
              {shown + 1} / {total}
            </Typography>
          )}
          <IconButton
            onClick={() => step(1)}
            aria-label="Next book"
            sx={arrowSx}
          >
            <ChevronRightIcon sx={{ fontSize: 20 }} />
          </IconButton>
        </Box>
      )}
    </Box>
  );
};
