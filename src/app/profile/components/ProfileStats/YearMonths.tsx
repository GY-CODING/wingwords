'use client';

import { WwCover } from '@/app/components/ww/WwCover';
import { WwPills } from '@/app/components/ww/WwPills';
import { displaySx, WW } from '@/app/components/ww/tokens';
import type { UserProfileBook } from '@/domain/user.model';
import { useTranslation } from '@/hooks/useTranslation';
import { Box } from '@mui/material';
import Link from 'next/link';
import React, { useMemo, useState } from 'react';
import {
  finishedYears,
  monthColumns,
  monthStreak,
} from '../../utils/readingStats';
import { statTextSx } from './StatPanel';

const YEARS_SHOWN = 6;

/** The year as twelve piles: every finished book is its own cover. */
export const YearMonths: React.FC<{ books: UserProfileBook[] }> = ({
  books,
}) => {
  const { t, locale } = useTranslation();
  const years = useMemo(() => finishedYears(books), [books]);
  const [chosen, setChosen] = useState<number | null>(null);
  const year = chosen ?? years[0] ?? new Date().getFullYear();
  const months = useMemo(() => monthColumns(books, year), [books, year]);
  const before = useMemo(
    () => monthColumns(books, year - 1).flat().length,
    [books, year]
  );

  if (years.length === 0)
    return (
      <Box component="p" sx={statTextSx}>
        {t('stats.monthly.noData')}
      </Box>
    );

  const counts = months.map((m) => m.length);
  const all = months.flat();
  const best = counts.indexOf(Math.max(...counts));
  const streak = monthStreak(counts);
  const diff = all.length - before;
  const monthName = (i: number, style: 'long' | 'short') =>
    new Date(year, i, 1).toLocaleDateString(locale, { month: style });
  const trend =
    diff === 0
      ? t('stats.booksYear.trendSame', { year: year - 1 })
      : t(diff > 0 ? 'stats.booksYear.trendUp' : 'stats.booksYear.trendDown', {
          diff,
          year: year - 1,
        });

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 3,
          mb: { xs: 3, md: 5 },
        }}
      >
        <Box sx={{ flex: '1 1 460px', minWidth: 0 }}>
          <Box
            component="p"
            sx={{
              ...displaySx,
              fontSize: { xs: 26, md: 40 },
              lineHeight: 1.15,
              textWrap: 'balance',
            }}
          >
            {t('stats.year.lead', {
              year,
              count: all.length,
              pages: all
                .reduce((n, b) => n + b.pageCount, 0)
                .toLocaleString(locale),
            })}
          </Box>
          <Box component="p" sx={{ ...statTextSx, mt: 1.5, fontSize: 18 }}>
            {[
              trend,
              t('stats.year.best', { month: monthName(best, 'long') }),
              streak > 1 && t('stats.monthly.streakChip', { count: streak }),
            ]
              .filter(Boolean)
              .join('. ')}
            .
          </Box>
        </Box>
        {years.length > 1 && (
          <WwPills
            label={t('stats.year.choose')}
            options={years
              .slice(0, YEARS_SHOWN)
              .map((y) => ({ id: y, label: String(y) }))}
            value={year}
            onChange={setChosen}
          />
        )}
      </Box>
      <Box
        component="ol"
        key={year}
        aria-label={t('profile.year.chart', { year })}
        sx={{
          listStyle: 'none',
          m: 0,
          p: 0,
          display: 'grid',
          gridTemplateColumns: 'repeat(12, minmax(0,1fr))',
          columnGap: { xs: '4px', sm: '10px', md: '18px' },
          alignItems: 'end',
        }}
      >
        {months.map((column, month) => {
          const step = Math.min(44, 250 / Math.max(column.length - 1, 1));
          return (
            <Box
              component="li"
              key={month}
              aria-label={`${monthName(month, 'long')}: ${column.length}`}
              sx={{ minWidth: 0, containerType: 'inline-size' }}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column-reverse',
                  perspective: '700px',
                }}
              >
                {column.map((book, i) => (
                  <Box
                    key={book.id}
                    component={Link}
                    href={`/books/${book.id}`}
                    aria-label={book.title}
                    className="ww-in"
                    sx={{
                      display: 'block',
                      position: 'relative',
                      zIndex: column.length - i,
                      mb: i === 0 ? 0 : `${step - 150}cqw`,
                      animationDelay: `${month * 35 + i * 30}ms`,
                      borderRadius: '5px',
                      '& > *': {
                        transition: `transform .25s ${WW.ease}`,
                        boxShadow: '0 -4px 14px rgba(0,0,0,.45)',
                      },
                      '@media (hover:hover) and (pointer:fine)': {
                        '&:hover > *': {
                          transform:
                            i === column.length - 1
                              ? 'translateY(-8px)'
                              : 'translateY(-34%)',
                        },
                      },
                      '&:focus-visible > *': {
                        outline: `2px solid ${WW.lilac}`,
                        outlineOffset: '2px',
                      },
                    }}
                  >
                    <WwCover
                      src={book.imageUrl}
                      title={book.title}
                      color={book.color}
                      width="100%"
                    />
                  </Box>
                ))}
              </Box>
              <Box
                sx={{
                  mt: { xs: 0.75, md: 1.25 },
                  height: { xs: 4, md: 8 },
                  borderRadius: '3px',
                  background: month === best ? WW.purple : WW.track,
                }}
              />
              <Box
                sx={{
                  mt: 1,
                  textAlign: 'center',
                  fontFamily: WW.serif,
                  fontSize: { xs: 11, md: 15 },
                  color: month === best ? WW.ink : WW.mute,
                  textTransform: 'capitalize',
                }}
              >
                {monthName(month, 'short').slice(0, 3)}
                <Box
                  component="span"
                  sx={{
                    display: 'block',
                    fontSize: { xs: 13, md: 20 },
                    fontWeight: 600,
                    fontVariantNumeric: 'tabular-nums',
                    color: column.length ? WW.ink : WW.faint,
                  }}
                >
                  {column.length}
                </Box>
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};
