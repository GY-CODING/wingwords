'use client';

import { WwCover } from '@/app/components/ww/WwCover';
import { WwStars } from '@/app/components/ww/WwStars';
import { WW } from '@/app/components/ww/tokens';
import HardcoverBook from '@/domain/HardcoverBook';
import { getBookDisplayData } from '@/hooks/useBookDisplay';
import { useTranslation } from '@/hooks/useTranslation';
import { Box, Skeleton } from '@mui/material';
import Link from 'next/link';
import React from 'react';

const GRID_SX = {
  listStyle: 'none',
  m: 0,
  p: 0,
  width: '100%',
  display: 'grid',
  gridTemplateColumns: {
    xs: 'repeat(2, minmax(0, 1fr))',
    sm: 'repeat(3, minmax(0, 1fr))',
    md: 'repeat(4, minmax(0, 1fr))',
    lg: 'repeat(5, minmax(0, 1fr))',
  },
  gap: { xs: '32px 18px', md: '48px 32px' },
} as const;

interface BooksGridProps {
  books: HardcoverBook[];
  isLoading: boolean;
}

export const BooksGrid: React.FC<BooksGridProps> = ({ books, isLoading }) => {
  const { t } = useTranslation();
  if (isLoading) {
    return (
      <Box aria-busy="true" sx={GRID_SX}>
        {Array.from({ length: 10 }, (_, i) => (
          <Skeleton
            key={i}
            variant="rounded"
            sx={{
              height: 'auto',
              aspectRatio: '2 / 3',
              borderRadius: '6px',
              bgcolor: WW.surface,
            }}
          />
        ))}
      </Box>
    );
  }

  return (
    <Box component="ul" sx={GRID_SX}>
      {books.map((book) => {
        const shown = getBookDisplayData(book);
        if (!shown) return null;
        const series = book.series?.[0]?.name;
        return (
          <Box
            component="li"
            key={book.id}
            sx={{ minWidth: 0, fontFamily: WW.serif }}
          >
            <Box
              component={Link}
              href={`/books/${book.id}`}
              prefetch={false}
              sx={{
                display: 'block',
                perspective: '900px',
                color: WW.ink,
                textDecoration: 'none',
                borderRadius: '6px',
                '& .cover': {
                  boxShadow: '0 18px 36px -8px rgba(0,0,0,.7)',
                  transition: `transform .3s ${WW.ease}`,
                },
                '@media (hover:hover) and (pointer:fine) and (prefers-reduced-motion: no-preference)':
                  {
                    '&:hover .cover': {
                      transform: 'rotateY(-14deg) translateZ(18px)',
                    },
                  },
                '&:focus-visible': {
                  outline: `2px solid ${WW.lilac}`,
                  outlineOffset: '6px',
                },
              }}
            >
              <Box className="cover">
                <WwCover
                  src={shown.coverUrl}
                  title={shown.title}
                  color={book.cover?.color}
                  width="100%"
                />
              </Box>
              <Box
                component="h3"
                sx={{
                  m: '16px 0 0',
                  fontSize: { xs: 17, md: 19 },
                  fontWeight: 600,
                  lineHeight: 1.25,
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  overflow: 'hidden',
                }}
              >
                {shown.title}
              </Box>
            </Box>
            <Box sx={{ mt: 0.5, fontSize: 16, color: WW.soft }}>
              {shown.author}
            </Box>
            {series && (
              <Box
                sx={{
                  fontSize: 15,
                  color: WW.lilac,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {series}
              </Box>
            )}
            {(book.averageRating ?? 0) > 0 && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  mt: 0.75,
                  fontSize: 15,
                  color: WW.mute,
                }}
              >
                <WwStars
                  value={book.averageRating}
                  tone="average"
                  size={15}
                  label={t('ww.rating.of5', {
                    rating: book.averageRating.toFixed(1),
                  })}
                />
                {book.averageRating.toFixed(1)}
              </Box>
            )}
          </Box>
        );
      })}
    </Box>
  );
};
