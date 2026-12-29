'use client';

import { WwCover } from '@/app/components/ww/WwCover';
import { WwStars } from '@/app/components/ww/WwStars';
import { WwStatus } from '@/app/components/ww/WwStatus';
import { WW, WW_STATUS } from '@/app/components/ww/tokens';
import { useTranslation } from '@/hooks/useTranslation';
import { bookThickness } from '@/utils/three/shelfLayout';
import { Box } from '@mui/material';
import Link from 'next/link';
import React from 'react';
import type { BookFacts } from './bookFacts';
import { ReviewLine } from './ReviewLine';

const PAGES =
  'repeating-linear-gradient(90deg, #e9e0d0 0 1px, #cfc4b0 1px 2px)';

interface BookTileProps {
  book: BookFacts;
  onReview: (book: BookFacts) => void;
}

/** A cover that turns on hover and shows how thick the book is. */
export const BookTile: React.FC<BookTileProps> = React.memo(
  ({ book, onReview }) => {
    const { t } = useTranslation();
    const depth = Math.round(bookThickness(book.pageCount) * 60);
    const status = book.statusLabel ? t(book.statusLabel) : '';

    return (
      <Box
        component="li"
        sx={{
          minWidth: 0,
          contentVisibility: 'auto',
          containIntrinsicSize: '200px 420px',
          fontFamily: WW.serif,
        }}
      >
        <Box
          component={Link}
          href={`/books/${book.id}`}
          sx={{
            display: 'block',
            color: WW.ink,
            textDecoration: 'none',
            outline: 'none',
            p: '10px 10px 0',
            m: '-10px -10px 0',
            perspective: '900px',
            '&:focus-visible .tile-book': {
              outline: `2px solid ${WW.lilac}`,
              outlineOffset: '4px',
            },
            '@media (hover:hover) and (pointer:fine) and (prefers-reduced-motion: no-preference)':
              {
                '&:hover .tile-book': {
                  transform: 'rotateY(-26deg) rotateX(3deg) scale(.96)',
                },
              },
          }}
        >
          <Box
            className="tile-book"
            sx={{
              position: 'relative',
              transformStyle: 'preserve-3d',
              transition: `transform .45s ${WW.ease}`,
              borderRadius: '6px',
            }}
          >
            <WwCover
              src={book.imageUrl}
              title={book.title}
              color={book.color}
              width="100%"
              radius={6}
              sx={{ boxShadow: '0 14px 30px -10px rgba(0,0,0,.7)' }}
            />
            <Box
              aria-hidden="true"
              sx={{
                position: 'absolute',
                top: '1%',
                bottom: '1%',
                left: '100%',
                width: depth,
                background: PAGES,
                transformOrigin: 'left',
                transform: 'translateX(-2px) rotateY(90deg)',
                backfaceVisibility: 'hidden',
              }}
            />
          </Box>
          {book.percent !== null && (
            <Box
              role="progressbar"
              aria-valuenow={book.percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={t('book.rating.progress')}
              sx={{
                height: 6,
                mt: 1.25,
                borderRadius: '3px',
                background: WW.track,
                overflow: 'hidden',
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
          <Box
            sx={{
              mt: 1.5,
              fontSize: 17,
              fontWeight: 600,
              lineHeight: 1.25,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {book.title}
          </Box>
          <Box
            sx={{
              mt: 0.5,
              fontSize: 15,
              color: WW.soft,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {book.author}
          </Box>
          {book.series && (
            <Box
              sx={{
                fontSize: 15,
                color: WW.lilac,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {book.series}
            </Box>
          )}
          {book.rating > 0 && (
            <Box sx={{ mt: 0.75, lineHeight: 0 }}>
              <WwStars
                value={book.rating}
                label={t('ww.rating.of5', { rating: book.rating })}
              />
            </Box>
          )}
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '4px 10px',
              mt: 1,
              fontSize: 14,
              color: WW.mute,
            }}
          >
            {status && (
              <WwStatus status={book.status}>
                {status}
                {book.percent !== null && ` ${book.percent} %`}
              </WwStatus>
            )}
            {book.pageCount > 0 &&
              t('book.card.pages', { count: book.pageCount })}
          </Box>
        </Box>
        {book.review && (
          <ReviewLine review={book.review} onOpen={() => onReview(book)} />
        )}
      </Box>
    );
  }
);
BookTile.displayName = 'BookTile';
