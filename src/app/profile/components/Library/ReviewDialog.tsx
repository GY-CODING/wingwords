'use client';

import { WwStars } from '@/app/components/ww/WwStars';
import { displaySx, WW } from '@/app/components/ww/tokens';
import { useTranslation } from '@/hooks/useTranslation';
import { Box, Dialog } from '@mui/material';
import React from 'react';
import type { BookFacts } from './bookFacts';
import { IconButton } from './IconButton';

interface ReviewDialogProps {
  book: BookFacts | null;
  onClose: () => void;
}

/** The whole review, in a sheet on phones and a window on desktop. */
export const ReviewDialog: React.FC<ReviewDialogProps> = ({
  book,
  onClose,
}) => {
  const { t } = useTranslation();
  return (
    <Dialog
      open={!!book}
      onClose={onClose}
      aria-labelledby="review-title"
      sx={{
        '& .MuiDialog-container': {
          alignItems: { xs: 'flex-end', sm: 'center' },
        },
      }}
      slotProps={{
        paper: {
          sx: {
            m: { xs: 0, sm: 3 },
            width: '100%',
            maxWidth: 620,
            background: WW.surface,
            backgroundImage: 'none',
            borderRadius: { xs: '24px 24px 0 0', sm: '24px' },
          },
        },
      }}
    >
      {book && (
        <Box sx={{ p: { xs: 3, sm: 4 } }}>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Box
                component="h2"
                id="review-title"
                sx={{ ...displaySx, fontSize: 28, lineHeight: 1.15 }}
              >
                {book.title}
              </Box>
              <Box
                component="p"
                sx={{
                  m: '8px 0 12px',
                  fontFamily: WW.serif,
                  fontSize: 16,
                  color: WW.mute,
                }}
              >
                {book.author}
              </Box>
              {book.rating > 0 && (
                <WwStars
                  value={book.rating}
                  size={18}
                  label={t('ww.rating.of5', { rating: book.rating })}
                />
              )}
            </Box>
            <IconButton
              icon="close"
              label={t('activity.likes.close')}
              onClick={onClose}
            />
          </Box>
          <Box
            component="p"
            sx={{
              m: '20px 0 0',
              fontFamily: WW.serif,
              fontStyle: 'italic',
              fontSize: 19,
              lineHeight: 1.6,
              color: WW.soft,
              whiteSpace: 'pre-line',
              overflowWrap: 'anywhere',
            }}
          >
            «{book.review}»
          </Box>
        </Box>
      )}
    </Dialog>
  );
};
