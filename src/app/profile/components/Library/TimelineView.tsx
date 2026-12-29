'use client';

import { EmptyShelf } from '@/app/components/ww/EmptyShelf';
import { WwPills } from '@/app/components/ww/WwPills';
import { displaySx, WW, WW_STATUS } from '@/app/components/ww/tokens';
import type { UserProfileBook } from '@/domain/user.model';
import { useDragScroll } from '@/hooks/useDragScroll';
import { useTranslation } from '@/hooks/useTranslation';
import { Box } from '@mui/material';
import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { readingSpans, spanTotals } from '../../utils/readingSpans';
import { layoutRiver } from '../../utils/timelineLayout';
import { TimelineCard } from './TimelineCard';
import { Totals } from './Totals';

const CARD = 196;
const STEP = CARD + 44;
const WAVE = 56;
/** Room over the cards for the year. */
const TOP = 72;
/** Where the thread crosses the cards, from their top. */
const THREAD = 118;

/**
 * Every reading along a river, oldest to newest: the thread runs behind the
 * covers and lifts them as it goes. It is dragged or scrolled sideways.
 */
export const TimelineView: React.FC<{ books: UserProfileBook[] }> = ({
  books,
}) => {
  const { t } = useTranslation();
  const scroller = useRef<HTMLDivElement>(null);
  useDragScroll(scroller);
  const spans = useMemo(() => readingSpans(books, new Date()), [books]);
  const river = useMemo(
    () => layoutRiver(spans, { step: STEP, wave: WAVE }),
    [spans]
  );

  // Opens on the latest books.
  useLayoutEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [river]);

  if (spans.length === 0)
    return (
      <EmptyShelf
        title={t('profile.timeline.empty.title')}
        text={t('profile.timeline.empty.subtitle')}
      />
    );

  const totals = spanTotals(spans);
  const goTo = (x: number) =>
    scroller.current?.scrollTo({
      left: x,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
    });

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          gap: 2,
          mb: 2,
        }}
      >
        <Box>
          <Box
            component="h3"
            sx={{ ...displaySx, fontSize: { xs: 28, md: 36 }, mb: 1 }}
          >
            {t('profile.timeline.title')}
          </Box>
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
                value: totals.pagesPerDay,
                label: t('profile.timeline.stats.pagesPerDay'),
                color: WW_STATUS.WANT_TO_READ,
              },
            ].filter((i) => i.value > 0)}
          />
        </Box>
        {river.years.length > 1 && (
          <WwPills
            label={t('stats.year.choose')}
            value={-1}
            onChange={goTo}
            options={river.years
              .slice(-6)
              .map((y) => ({ id: y.x, label: String(y.year) }))}
          />
        )}
      </Box>

      <Box
        ref={scroller}
        tabIndex={0}
        role="region"
        aria-label={t('profile.timeline.title')}
        sx={{
          overflowX: 'auto',
          overflowY: 'hidden',
          cursor: 'grab',
          scrollbarColor: `${WW.lineStrong} transparent`,
          scrollbarWidth: 'thin',
          borderRadius: '20px',
          '&[data-dragging]': { cursor: 'grabbing', userSelect: 'none' },
          '&:focus-visible': { outline: `2px solid ${WW.lilac}` },
        }}
      >
        <Box
          sx={{
            position: 'relative',
            width: river.width,
            pt: `${TOP}px`,
            pb: `${WAVE + 24}px`,
          }}
        >
          <svg
            width={river.width}
            height={WAVE + 8}
            aria-hidden="true"
            style={{
              position: 'absolute',
              left: 0,
              top: TOP + THREAD,
              overflow: 'visible',
            }}
          >
            <defs>
              {/* In user space: the box of a flat path has no height. */}
              <linearGradient
                id="wwRiver"
                gradientUnits="userSpaceOnUse"
                x1="0"
                x2="1400"
                y1="0"
                y2="0"
                spreadMethod="reflect"
              >
                <stop offset="0" stopColor="#7C3AED" />
                <stop offset=".5" stopColor="#C026D3" />
                <stop offset="1" stopColor="#6366F1" />
              </linearGradient>
            </defs>
            <path
              d={river.path}
              fill="none"
              stroke="url(#wwRiver)"
              strokeWidth="5"
            />
          </svg>
          <Box
            component="ol"
            sx={{
              listStyle: 'none',
              m: 0,
              p: 0,
              display: 'flex',
              alignItems: 'flex-start',
            }}
          >
            {river.nodes.map(({ span, y, year }) => (
              <Box
                component="li"
                key={span.id}
                sx={{
                  position: 'relative',
                  flex: `0 0 ${STEP}px`,
                  boxSizing: 'border-box',
                  px: `${(STEP - CARD) / 2}px`,
                  transform: `translateY(${y}px)`,
                }}
              >
                {year !== null && (
                  <Box
                    sx={{
                      ...displaySx,
                      position: 'absolute',
                      left: (STEP - CARD) / 2 + 4,
                      bottom: 'calc(100% + 10px)',
                      fontSize: 38,
                      color: WW.lilac,
                    }}
                  >
                    {year}
                  </Box>
                )}
                <TimelineCard span={span} />
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
