'use client';

import { WwCover } from '@/app/components/ww/WwCover';
import { WW } from '@/app/components/ww/tokens';
import { useTranslation } from '@/hooks/useTranslation';
import { inkFor, luminance, shade } from '@/utils/three/color';
import { Box } from '@mui/material';
import { format, isToday } from 'date-fns';
import Link from 'next/link';
import React, { useMemo } from 'react';
import { finishedOn, monthWeeks } from '../../utils/calendarMonth';
import type { ReadingSpan } from '../../utils/readingSpans';

interface CalendarMonthProps {
  spans: ReadingSpan[];
  month: Date;
}

/** Bars in the colour of each cover, and the cover itself on the day it was finished. */
export const CalendarMonth: React.FC<CalendarMonthProps> = ({
  spans,
  month,
}) => {
  const { t, locale } = useTranslation();
  const weeks = useMemo(() => monthWeeks(spans, month), [spans, month]);

  return (
    <Box sx={{ fontFamily: WW.serif }}>
      <Box
        aria-hidden="true"
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, minmax(0,1fr))',
          mb: 1,
          fontSize: 15,
          color: WW.mute,
          textAlign: 'center',
        }}
      >
        {weeks[0].days.map(({ date }) => (
          <span key={date.getDay()}>
            {date.toLocaleDateString(locale, { weekday: 'short' })}
          </span>
        ))}
      </Box>
      <Box sx={{ display: 'grid', gap: '6px' }}>
        {weeks.map((week) => (
          <Box
            key={week.days[0].date.getTime()}
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, minmax(0,1fr))',
              gridTemplateRows: {
                xs: `minmax(58px, auto) ${'10px '.repeat(week.lanes)}4px`,
                md: `minmax(76px, auto) ${'28px '.repeat(week.lanes)}6px`,
              },
              columnGap: '6px',
              rowGap: '3px',
            }}
          >
            {week.days.map(({ date, inMonth }, i) => (
              <Box
                key={i}
                aria-hidden="true"
                sx={{
                  gridColumn: i + 1,
                  gridRow: '1 / -1',
                  borderRadius: '14px',
                  // Not with opacity: it would lift the cell over the bars.
                  background: isToday(date)
                    ? 'rgba(147,51,234,.28)'
                    : inMonth
                      ? 'rgba(168,85,247,.07)'
                      : 'rgba(168,85,247,.025)',
                }}
              />
            ))}
            {week.days.map(({ date, inMonth }, i) => (
              <Box
                key={i}
                sx={{
                  gridColumn: i + 1,
                  gridRow: 1,
                  p: { xs: 0.75, md: 1.25 },
                  display: 'flex',
                  flexDirection: { xs: 'column', md: 'row' },
                  justifyContent: 'space-between',
                  gap: 0.5,
                  minWidth: 0,
                  opacity: inMonth ? 1 : 0.35,
                }}
              >
                <Box
                  component="time"
                  dateTime={format(date, 'yyyy-MM-dd')}
                  aria-current={isToday(date) ? 'date' : undefined}
                  sx={{
                    fontSize: { xs: 14, md: 17 },
                    fontWeight: isToday(date) ? 700 : 400,
                    color: isToday(date) ? WW.lavender : WW.soft,
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {date.getDate()}
                </Box>
                <Box
                  sx={{
                    display: 'flex',
                    alignSelf: { xs: 'center', md: 'auto' },
                  }}
                >
                  {finishedOn(spans, date)
                    .slice(0, 3)
                    .map((span, at) => (
                      <Box
                        key={span.id}
                        component={Link}
                        href={`/books/${span.id}`}
                        aria-label={t('profile.calendar.finishedBook', {
                          title: span.title,
                        })}
                        sx={{
                          ml: at ? { xs: '-18px', md: '-26px' } : 0,
                          width: { xs: 26, md: 46 },
                          boxShadow: '0 8px 18px rgba(0,0,0,.5)',
                          transition: `transform .2s ${WW.ease}`,
                          '@media (hover:hover) and (pointer:fine)': {
                            '&:hover': {
                              transform: 'translateY(-4px) scale(1.12)',
                              zIndex: 3,
                            },
                          },
                        }}
                      >
                        <WwCover
                          src={span.coverUrl}
                          title=""
                          color={span.color}
                          width="100%"
                          radius={4}
                        />
                      </Box>
                    ))}
                </Box>
              </Box>
            ))}
            {week.segments.map(({ span, from, to, lane, ...s }) => {
              const color = shade(
                span.color,
                luminance(span.color) > 0.35 ? -0.4 : -0.12
              );
              return (
                <Box
                  key={span.id}
                  component={Link}
                  href={`/books/${span.id}`}
                  aria-label={span.title}
                  sx={{
                    gridColumn: `${from + 1} / ${to + 2}`,
                    gridRow: lane + 2,
                    ml: s.starts ? { xs: '3px', md: '8px' } : 0,
                    mr: s.ends ? { xs: '3px', md: '8px' } : 0,
                    borderRadius: `${s.starts ? 8 : 0}px ${s.ends ? 8 : 0}px ${s.ends ? 8 : 0}px ${s.starts ? 8 : 0}px`,
                    background: color,
                    boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.12)',
                    color: inkFor(color),
                    px: 1.25,
                    fontSize: 14,
                    fontWeight: 600,
                    lineHeight: '28px',
                    textDecoration: 'none',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    transition: 'filter .2s',
                    '&:hover': { filter: 'brightness(1.25)' },
                    '&:focus-visible': { outline: `2px solid ${WW.lilac}` },
                  }}
                >
                  <Box
                    component="span"
                    sx={{ display: { xs: 'none', md: 'inline' } }}
                  >
                    {span.title}
                  </Box>
                </Box>
              );
            })}
          </Box>
        ))}
      </Box>
    </Box>
  );
};
