'use client';

import HardcoverBook from '@/domain/HardcoverBook';
import { getBookDisplayData } from '@/hooks/useBookDisplay';
import { useTranslation } from '@/hooks/useTranslation';
import { lora } from '@/utils/fonts/fonts';
import { Box, Paper, Typography } from '@mui/material';
import React, { useMemo } from 'react';
import { buildMonthWeeks, CalendarBook } from './monthDays';
import { MonthCalendarSkeleton } from './MonthCalendarSkeleton';
import { FINISHED, READING, Week } from './MonthCalendarWeek';
import { range } from '@/utils/functions/range';

interface MonthCalendarProps {
  books: HardcoverBook[];
  isLoading: boolean;
}

function weekdayNames(locale: string): string[] {
  const format = new Intl.DateTimeFormat(locale, { weekday: 'narrow' });
  // 2024-01-01 was a Monday.
  return Array.from({ length: 7 }, (_, i) =>
    format.format(new Date(2024, 0, 1 + i))
  );
}

function toCalendarBook(book: HardcoverBook): CalendarBook {
  const display = getBookDisplayData(book);
  return {
    id: book.id,
    title: display?.title ?? book.title,
    status: display?.status ?? book.userData?.status,
    startDate: book.userData?.startDate,
    endDate: book.userData?.endDate,
  };
}

const Legend: React.FC<{ background: string; label: string }> = ({
  background,
  label,
}) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
    <Box sx={{ width: 14, height: 6, borderRadius: 3, background }} />
    <Typography sx={{ fontSize: 11, color: 'rgba(255,255,255,0.5)' }}>
      {label}
    </Typography>
  </Box>
);

/** This month at a glance: each book read or in progress as a line. */
export const MonthCalendar: React.FC<MonthCalendarProps> = ({
  books,
  isLoading,
}) => {
  const { t, locale } = useTranslation();
  const weeks = useMemo(
    () => buildMonthWeeks(books.map(toCalendarBook)),
    [books]
  );
  const weekdays = useMemo(() => weekdayNames(locale), [locale]);
  const monthYear = new Intl.DateTimeFormat(locale, {
    month: 'long',
    year: 'numeric',
  }).format(new Date());
  // Only the first letter: CSS capitalize would also turn «de» into «De».
  const title =
    monthYear.charAt(0).toLocaleUpperCase(locale) + monthYear.slice(1);

  return (
    <Paper
      sx={{
        background: 'rgba(255, 255, 255, 0.03)',
        borderRadius: '16px',
        border: '1px solid rgba(255, 255, 255, 0.06)',
        p: 2,
      }}
    >
      <Typography
        sx={{
          color: '#fff',
          fontWeight: 700,
          fontSize: 16,
          mb: 1.5,
          fontFamily: lora.style.fontFamily,
        }}
      >
        {title}
      </Typography>

      {isLoading ? (
        <MonthCalendarSkeleton />
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          <Box
            aria-hidden
            sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}
          >
            {range(weekdays.length).map((i) => (
              <Typography
                key={i}
                sx={{
                  fontSize: 10,
                  textAlign: 'center',
                  color: 'rgba(255,255,255,0.35)',
                }}
              >
                {weekdays[i]}
              </Typography>
            ))}
          </Box>
          {range(weeks.length).map((i) => (
            <Week key={i} week={weeks[i]} />
          ))}
        </Box>
      )}

      <Box sx={{ display: 'flex', gap: 2, mt: 1.5 }}>
        <Legend background={READING} label={t('dashboard.calendar.reading')} />
        <Legend
          background={FINISHED}
          label={t('dashboard.calendar.finished')}
        />
      </Box>
    </Paper>
  );
};
