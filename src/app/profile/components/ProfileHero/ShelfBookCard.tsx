'use client';

import { useStatusConfig } from '@/app/lists/hooks/useStatusConfig';
import { WwButton } from '@/app/components/ww/WwButton';
import { WwStars } from '@/app/components/ww/WwStars';
import { WwStatus } from '@/app/components/ww/WwStatus';
import { WW } from '@/app/components/ww/tokens';
import { useTranslation } from '@/hooks/useTranslation';
import { SceneBook } from '@/utils/three/sceneBooks';
import CloseIcon from '@mui/icons-material/Close';
import { Box, IconButton } from '@mui/material';
import React from 'react';

interface ShelfBookCardProps {
  book: SceneBook;
  /** Opposite the book, which would end up behind the card. */
  side: 'left' | 'right';
  review: string | null;
  onReview: () => void;
  onClose: () => void;
}

/** About three lines of the card: from here on it may be cut. */
const LONG_REVIEW = 110;

const fmt = (n: number) =>
  n.toLocaleString(undefined, { maximumFractionDigits: 1 });

export const ShelfBookCard: React.FC<ShelfBookCardProps> = ({
  book,
  side,
  review,
  onReview,
  onClose,
}) => {
  const { t } = useTranslation();
  const statuses = useStatusConfig();
  const status = statuses[book.status];

  return (
    <Box
      component="aside"
      aria-live="polite"
      className="ww-in"
      sx={{
        position: 'absolute',
        [side]: 0,
        bottom: 0,
        width: { xs: '100%', sm: 320 },
        boxSizing: 'border-box',
        p: 2.75,
        borderRadius: '24px',
        background: 'rgba(14,12,18,.94)',
        boxShadow: '0 20px 60px rgba(0,0,0,.5)',
        pointerEvents: 'auto',
      }}
    >
      <IconButton
        aria-label={t('profile.shelf.close')}
        onClick={onClose}
        size="small"
        sx={{ position: 'absolute', top: 10, right: 10, color: WW.mute }}
      >
        <CloseIcon fontSize="small" />
      </IconButton>
      {status && <WwStatus status={book.status}>{status.label}</WwStatus>}
      <Box
        component="h2"
        sx={{
          m: '12px 0 0',
          pr: 3,
          fontFamily: WW.serif,
          fontWeight: 600,
          fontSize: { xs: 23, md: 28 },
          lineHeight: 1.15,
          color: WW.ink,
          display: '-webkit-box',
          WebkitLineClamp: { xs: 2, md: 3 },
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}
      >
        {book.title}
      </Box>
      <Box
        component="p"
        sx={{
          m: '6px 0 0',
          fontFamily: WW.serif,
          fontStyle: 'italic',
          fontSize: 17,
          color: WW.soft,
        }}
      >
        {book.author}
      </Box>
      <Box
        sx={{
          display: 'flex',
          gap: 2,
          mt: 1.75,
          fontFamily: WW.serif,
          fontSize: 15,
          flexWrap: 'wrap',
        }}
      >
        {book.rating > 0 && (
          <WwStars
            value={book.rating}
            size={18}
            label={t('ww.rating.of5', { rating: fmt(book.rating) })}
          />
        )}
        {book.averageRating > 0 && (
          <Box component="span" sx={{ color: WW.yellow }}>
            {t('profile.shelf.average', { rating: fmt(book.averageRating) })}
          </Box>
        )}
      </Box>
      {review && (
        <Box sx={{ mt: 1.75 }}>
          <Box
            component="p"
            sx={{
              m: 0,
              fontFamily: WW.serif,
              fontStyle: 'italic',
              fontSize: 16,
              lineHeight: 1.5,
              color: WW.soft,
              overflowWrap: 'anywhere',
              display: '-webkit-box',
              WebkitLineClamp: { xs: 3, md: 5 },
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            «{review}»
          </Box>
          {review.length > LONG_REVIEW && (
            <Box
              component="button"
              type="button"
              onClick={onReview}
              sx={{
                mt: 0.5,
                p: 0,
                minHeight: 32,
                border: 0,
                background: 'none',
                fontFamily: WW.serif,
                fontSize: 15,
                color: WW.lilac,
                cursor: 'pointer',
                '&:hover': { textDecoration: 'underline' },
              }}
            >
              {t('profile.shelf.review')}
            </Box>
          )}
        </Box>
      )}
      <WwButton
        href={`/books/${book.id}`}
        variant="soft"
        sx={{ mt: 2, width: '100%' }}
      >
        {t('profile.shelf.open')}
      </WwButton>
    </Box>
  );
};
