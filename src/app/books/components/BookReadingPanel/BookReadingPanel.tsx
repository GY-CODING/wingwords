'use client';

import { useBookRatingState } from '@/app/components/atoms/BookRating/hooks/useBookRatingState';
import { BookRatingProps } from '@/app/components/atoms/BookRating/types';
import RatingStars from '@/app/components/atoms/RatingStars/RatingStars';
import { useRemoveBook } from '@/hooks/useRemoveBook';
import { useTranslation } from '@/lib/i18n/I18nProvider';
import { lora } from '@/utils/fonts/fonts';
import { EBookStatus } from '@gycoding/nebula';
import BarChartRoundedIcon from '@mui/icons-material/BarChartRounded';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import StarOutlineRoundedIcon from '@mui/icons-material/StarOutlineRounded';
import {
  Box,
  Button,
  CircularProgress,
  TextField,
  Typography,
} from '@mui/material';
import React from 'react';
import { ReadingCard } from './ReadingCard';
import { progressLabel, ReadingProgress } from './ReadingProgress';
import { ReadingReviewField } from './ReadingReviewField';
import { ReadingStatusTiles } from './ReadingStatusTiles';

interface BookReadingPanelProps extends BookRatingProps {
  pageCount?: number;
  /** Hall of Fame toggle, shown between the sections and the save button. */
  hallOfFame?: React.ReactNode;
}

const DATE_FIELD_SX = {
  flex: 1,
  '& .MuiOutlinedInput-root': {
    background: 'rgba(255,255,255,0.05)',
    borderRadius: '10px',
    colorScheme: 'dark',
    '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' },
  },
  '& .MuiInputLabel-root': { color: 'rgba(255,255,255,0.6)' },
  input: { color: '#fff', fontSize: 14, fontFamily: lora.style.fontFamily },
} as const;

/**
 * "Your reading", always open under the cover instead of in a menu or a
 * bottom sheet: status, rating, progress, dates, review and save.
 */
export function BookReadingPanel({
  pageCount,
  hallOfFame,
  ...ratingProps
}: Readonly<BookReadingPanelProps>) {
  const { t, locale } = useTranslation();
  const { state, handlers } = useBookRatingState(ratingProps);
  const { handleDeleteBook } = useRemoveBook();
  const { apiBook, bookId, mutate, isLoggedIn, isRatingLoading } = ratingProps;

  const isSaved =
    !!apiBook?.userData && apiBook.userData.status !== EBookStatus.RATE;
  const busy = state.isSubmitting || isRatingLoading;

  const shortDate = (iso: string) =>
    iso
      ? new Intl.DateTimeFormat(locale, {
          day: 'numeric',
          month: 'short',
        }).format(new Date(iso))
      : '';
  const datesSummary =
    state.tempStartDate || state.tempEndDate
      ? `${shortDate(state.tempStartDate) || '…'} → ${shortDate(state.tempEndDate) || '…'}`
      : t('book.reading.add');

  const remove = () =>
    handleDeleteBook(
      bookId,
      mutate
        ? (_data, options) =>
            mutate({ ...apiBook!, userData: undefined }, options)
        : undefined
    );

  if (!isLoggedIn) {
    return (
      <Typography
        sx={{
          fontFamily: lora.style.fontFamily,
          color: '#C9C2D3',
          fontSize: 17,
          textAlign: 'center',
        }}
      >
        {t('book.rating.signIn')}
      </Typography>
    );
  }

  return (
    <Box
      component="section"
      aria-labelledby="book-reading-title"
      sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, width: '100%' }}
    >
      <Typography
        id="book-reading-title"
        component="h2"
        sx={{
          fontFamily: lora.style.fontFamily,
          fontSize: 28,
          fontWeight: 600,
          letterSpacing: '-.01em',
          color: '#F4F1F8',
          mb: 0.5,
        }}
      >
        {t('book.reading.title')}
      </Typography>

      <ReadingStatusTiles
        value={state.tempStatus}
        onChange={handlers.setTempStatus}
        disabled={busy}
      />

      <ReadingCard
        icon={<StarOutlineRoundedIcon />}
        title={t('book.rating.section.rating')}
        trailing={state.tempRating ? `${state.tempRating} / 5` : undefined}
      >
        <RatingStars
          rating={state.tempRating}
          onRatingChange={handlers.setTempRating}
          disabled={busy}
          isLoading={isRatingLoading}
        />
      </ReadingCard>

      {state.tempStatus === EBookStatus.READING && (
        <ReadingCard
          icon={<BarChartRoundedIcon />}
          title={t('book.rating.progress')}
          trailing={progressLabel(
            Number(state.tempProgress),
            state.isProgressPercent,
            pageCount,
            t('book.progress.pages.suffix')
          )}
        >
          <ReadingProgress
            value={Number(state.tempProgress)}
            onChange={handlers.setTempProgress}
            isPercent={state.isProgressPercent}
            onModeChange={handlers.setIsProgressPercent}
            pageCount={pageCount}
          />
        </ReadingCard>
      )}

      <ReadingCard
        icon={<CalendarMonthOutlinedIcon />}
        title={t('book.reading.section.dates')}
        trailing={datesSummary}
        collapsible
      >
        <Box sx={{ display: 'flex', gap: 1.25 }}>
          <TextField
            type="date"
            size="small"
            label={t('book.rating.startDate')}
            value={state.tempStartDate}
            onChange={(e) => handlers.setTempStartDate(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
            sx={DATE_FIELD_SX}
          />
          <TextField
            type="date"
            size="small"
            label={t('book.rating.endDate')}
            value={state.tempEndDate}
            onChange={(e) => handlers.setTempEndDate(e.target.value)}
            slotProps={{ inputLabel: { shrink: true } }}
            sx={DATE_FIELD_SX}
          />
        </Box>
      </ReadingCard>

      <ReadingCard
        icon={<EditOutlinedIcon />}
        title={t('book.reading.section.review')}
        trailing={state.tempReview ? undefined : t('book.reading.add')}
        collapsible
      >
        <ReadingReviewField
          value={state.tempReview}
          onChange={handlers.setTempReview}
          disabled={busy}
        />
      </ReadingCard>

      {hallOfFame && (
        <Box sx={{ '& > *': { maxWidth: 'none !important' } }}>
          {hallOfFame}
        </Box>
      )}

      <Button
        variant="contained"
        onClick={handlers.handleApply}
        disabled={busy}
        sx={{
          minHeight: 48,
          borderRadius: '14px',
          textTransform: 'none',
          fontFamily: lora.style.fontFamily,
          fontSize: 15,
          fontWeight: 600,
          background: '#9333ea',
          boxShadow: 'none',
          '&:hover': { background: '#7e22ce', boxShadow: 'none' },
        }}
      >
        {state.isSubmitting ? (
          <CircularProgress size={20} sx={{ color: '#fff' }} />
        ) : (
          t('book.reading.save')
        )}
      </Button>

      {isSaved && (
        <Button
          onClick={remove}
          disabled={busy}
          sx={{
            textTransform: 'none',
            fontFamily: lora.style.fontFamily,
            fontSize: 13,
            color: 'rgba(248,113,113,0.85)',
            '&:hover': { background: 'rgba(248,113,113,0.08)' },
          }}
        >
          {t('book.reading.remove')}
        </Button>
      )}
    </Box>
  );
}
