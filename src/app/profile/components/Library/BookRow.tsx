'use client';

import { WwCover } from '@/app/components/ww/WwCover';
import { WwStars } from '@/app/components/ww/WwStars';
import { WwStatus } from '@/app/components/ww/WwStatus';
import { WW, WW_STATUS } from '@/app/components/ww/tokens';
import { useTranslation } from '@/hooks/useTranslation';
import { Box } from '@mui/material';
import Link from 'next/link';
import React from 'react';
import type { BookFacts } from './bookFacts';
import { ReviewLine } from './ReviewLine';

interface BookRowProps {
  book: BookFacts;
  onReview: (book: BookFacts) => void;
}

const cut = {
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
} as const;

/** One book per line, with everything the owner wrote down about it. */
export const BookRow: React.FC<BookRowProps> = React.memo(
  ({ book, onReview }) => {
    const { t, locale } = useTranslation();
    const date = (value: string | Date | null) =>
      value
        ? new Date(value).toLocaleDateString(locale, {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
          })
        : null;
    const start = date(book.startDate);
    const end = book.reading ? t('profile.timeline.now') : date(book.endDate);
    const dates = start && end ? `${start} – ${end}` : (start ?? end);

    return (
      <Box
        component="li"
        sx={{
          position: 'relative',
          display: 'grid',
          gridTemplateColumns: {
            xs: '64px minmax(0,1fr)',
            md: '64px minmax(0,1fr) 190px 210px 92px',
          },
          columnGap: { xs: 2, md: 3 },
          rowGap: 0.5,
          alignItems: 'center',
          p: { xs: 1.5, md: 1.75 },
          pr: { md: 3 },
          borderRadius: '18px',
          fontFamily: WW.serif,
          fontSize: 16,
          color: WW.soft,
          contentVisibility: 'auto',
          containIntrinsicSize: '100% 124px',
          transition: 'background-color .2s',
          '&:hover': { background: WW.surface },
          '&:hover .row-cover': {
            transform: 'perspective(500px) rotateY(-16deg) scale(1.05)',
          },
        }}
      >
        <Box
          className="row-cover"
          sx={{
            gridRow: { xs: '1 / span 3', md: 'auto' },
            alignSelf: 'start',
            transition: `transform .3s ${WW.ease}`,
            '@media (prefers-reduced-motion: reduce)': {
              transform: 'none !important',
            },
          }}
        >
          <WwCover
            src={book.imageUrl}
            title={book.title}
            color={book.color}
            width={64}
          />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Box
            component={Link}
            href={`/books/${book.id}`}
            sx={{
              display: 'block',
              color: WW.ink,
              fontSize: { xs: 18, md: 21 },
              fontWeight: 600,
              lineHeight: 1.3,
              textDecoration: 'none',
              ...cut,
              // The whole line opens the book; the review stays above it.
              '&::after': {
                content: '""',
                position: 'absolute',
                inset: 0,
                borderRadius: '18px',
              },
              '&:focus-visible': { outline: 'none' },
              '&:focus-visible::after': { outline: `2px solid ${WW.lilac}` },
            }}
          >
            {book.title}
          </Box>
          <Box sx={cut}>
            {book.author}
            {book.series && (
              <Box component="span" sx={{ color: WW.lilac }}>
                {', '}
                {book.series}
              </Box>
            )}
          </Box>
          {book.review && (
            <Box sx={{ position: 'relative', zIndex: 1, maxWidth: 520 }}>
              <ReviewLine review={book.review} onOpen={() => onReview(book)} />
            </Box>
          )}
        </Box>
        <Box sx={{ minWidth: 0 }}>
          {book.rating > 0 ? (
            <Box sx={{ lineHeight: 0, mb: 0.5 }}>
              <WwStars
                value={book.rating}
                size={18}
                label={t('ww.rating.of5', { rating: book.rating })}
              />
            </Box>
          ) : null}
          {book.statusLabel && (
            <WwStatus status={book.status}>
              {t(book.statusLabel)}
              {book.percent !== null && ` ${book.percent} %`}
            </WwStatus>
          )}
          {book.percent !== null && (
            <Box
              aria-hidden="true"
              sx={{
                mt: 0.75,
                height: 6,
                borderRadius: '3px',
                background: WW.track,
              }}
            >
              <Box
                sx={{
                  width: `${book.percent}%`,
                  height: '100%',
                  borderRadius: '3px',
                  background: WW_STATUS.READING,
                }}
              />
            </Box>
          )}
        </Box>
        <Box sx={{ fontSize: 15, color: WW.mute }}>{dates}</Box>
        <Box
          sx={{
            display: { xs: 'none', md: 'block' },
            fontSize: 15,
            color: WW.mute,
            textAlign: 'right',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {book.pageCount > 0 &&
            t('book.card.pages', {
              count: book.pageCount.toLocaleString(locale),
            })}
        </Box>
      </Box>
    );
  }
);
BookRow.displayName = 'BookRow';
