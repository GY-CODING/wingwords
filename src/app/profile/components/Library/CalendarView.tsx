'use client';

import { WwButton } from '@/app/components/ww/WwButton';
import { WwCover } from '@/app/components/ww/WwCover';
import { WwStars } from '@/app/components/ww/WwStars';
import { displaySx, WW, WW_STATUS } from '@/app/components/ww/tokens';
import type { UserProfileBook } from '@/domain/user.model';
import { useTranslation } from '@/hooks/useTranslation';
import { Box } from '@mui/material';
import { addMonths, isSameMonth, startOfMonth } from 'date-fns';
import Link from 'next/link';
import React, { useMemo, useState } from 'react';
import { finishedIn } from '../../utils/calendarMonth';
import { readingSpans, spanTotals } from '../../utils/readingSpans';
import { CalendarMonth } from './CalendarMonth';
import { EmptyShelf } from '@/app/components/ww/EmptyShelf';
import { IconButton } from './IconButton';
import { Totals } from './Totals';

/** The month on the left, what was finished in it on the right. */
export const CalendarView: React.FC<{ books: UserProfileBook[] }> = ({
  books,
}) => {
  const { t, locale } = useTranslation();
  const spans = useMemo(
    () => readingSpans(books, new Date()).filter((s) => !s.endUnknown),
    [books]
  );
  const [month, setMonth] = useState(() =>
    // The last month with something to show.
    startOfMonth(
      new Date(Math.max(...spans.map((s) => s.end.getTime()), 0) || Date.now())
    )
  );
  if (spans.length === 0)
    return (
      <EmptyShelf
        title={t('profile.calendar.empty.title')}
        text={t('profile.calendar.empty.subtitle')}
      />
    );

  const totals = spanTotals(spans);
  const finished = finishedIn(spans, month);
  const monthLabel = month.toLocaleDateString(locale, { month: 'long' });

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0,1fr)',
          lg: 'minmax(0,1fr) 320px',
        },
        gap: { xs: 4, lg: 5 },
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 1,
            mb: 2.5,
          }}
        >
          <Box
            component="h3"
            aria-live="polite"
            sx={{
              ...displaySx,
              fontSize: { xs: 30, md: 52 },
              mr: 'auto',
              '&::first-letter': { textTransform: 'uppercase' },
            }}
          >
            {monthLabel}{' '}
            <Box component="span" sx={{ color: WW.mute }}>
              {month.getFullYear()}
            </Box>
          </Box>
          {!isSameMonth(month, new Date()) && (
            <WwButton
              variant="ghost"
              size="sm"
              onClick={() => setMonth(startOfMonth(new Date()))}
            >
              {t('profile.calendar.today')}
            </WwButton>
          )}
          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton
              icon="left"
              label={t('profile.calendar.prev')}
              onClick={() => setMonth((m) => addMonths(m, -1))}
            />
            <IconButton
              icon="right"
              label={t('profile.calendar.next')}
              onClick={() => setMonth((m) => addMonths(m, 1))}
            />
          </Box>
        </Box>
        <CalendarMonth spans={spans} month={month} />
      </Box>

      <Box component="aside" sx={{ minWidth: 0 }}>
        <Box
          component="h4"
          sx={{ ...displaySx, fontSize: 24, lineHeight: 1.2, mb: 2.5 }}
        >
          {t('profile.calendar.finishedIn', { month: monthLabel })}
        </Box>
        {finished.length === 0 ? (
          <Box
            component="p"
            sx={{ m: 0, fontFamily: WW.serif, fontSize: 17, color: WW.mute }}
          >
            {t('profile.calendar.none')}
          </Box>
        ) : (
          <Box
            component="ul"
            sx={{
              listStyle: 'none',
              m: 0,
              p: 0,
              display: 'grid',
              gridTemplateColumns: {
                xs: 'minmax(0,1fr)',
                sm: '1fr 1fr',
                lg: 'minmax(0,1fr)',
              },
              gap: 2,
            }}
          >
            {finished.map((span) => (
              <Box
                component="li"
                key={span.id}
                sx={{ display: 'flex', gap: 2, alignItems: 'center' }}
              >
                <WwCover
                  src={span.coverUrl}
                  title={span.title}
                  color={span.color}
                  width={60}
                />
                <Box sx={{ minWidth: 0, fontFamily: WW.serif }}>
                  <Box
                    component={Link}
                    href={`/books/${span.id}`}
                    sx={{
                      color: WW.ink,
                      fontSize: 17,
                      fontWeight: 600,
                      lineHeight: 1.3,
                      textDecoration: 'none',
                      '&:hover': { color: WW.lavender },
                    }}
                  >
                    {span.title}
                  </Box>
                  <Box sx={{ fontSize: 15, color: WW.mute, mb: 0.5 }}>
                    {t(
                      span.days === 1
                        ? 'profile.timeline.day'
                        : 'profile.timeline.days',
                      { count: span.days }
                    )}
                  </Box>
                  {span.rating > 0 && (
                    <WwStars
                      value={span.rating}
                      size={14}
                      label={t('ww.rating.of5', { rating: span.rating })}
                    />
                  )}
                </Box>
              </Box>
            ))}
          </Box>
        )}
        <Box sx={{ mt: 4 }}>
          <Totals
            items={[
              {
                value: totals.finished,
                label: t('profile.calendar.stats.finished'),
                color: WW_STATUS.READ,
              },
              {
                value: totals.reading,
                label: t('profile.calendar.stats.reading'),
                color: WW_STATUS.READING,
              },
              {
                value: totals.pages.toLocaleString(locale),
                label: t('profile.calendar.stats.pages'),
                color: WW_STATUS.WANT_TO_READ,
              },
            ].filter((i) => i.value !== 0)}
          />
        </Box>
      </Box>
    </Box>
  );
};
