'use client';

import { WwCover } from '@/app/components/ww/WwCover';
import { WwStatus } from '@/app/components/ww/WwStatus';
import { WW, WW_STATUS } from '@/app/components/ww/tokens';
import { useTranslation } from '@/hooks/useTranslation';
import { Box } from '@mui/material';
import Link from 'next/link';
import React from 'react';
import type { ReadingSpan } from '../../utils/readingSpans';

const oneLine = {
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
} as const;

/** A book on the river: cover, when it was read and how fast. */
export const TimelineCard: React.FC<{ span: ReadingSpan }> = ({ span }) => {
  const { t, locale } = useTranslation();
  const date = (d: Date) =>
    d.toLocaleDateString(locale, { day: 'numeric', month: 'short' });
  const status = span.reading ? 'READING' : 'READ';
  const dates = span.endUnknown
    ? date(span.start)
    : `${date(span.start)} – ${span.reading ? t('profile.timeline.now').toLowerCase() : date(span.end)}`;

  return (
    <Box
      component={Link}
      href={`/books/${span.id}`}
      draggable={false}
      sx={{
        position: 'relative',
        display: 'block',
        p: 1.5,
        borderRadius: '20px',
        background: WW.surface,
        color: WW.ink,
        textDecoration: 'none',
        fontFamily: WW.serif,
        transition: `transform .3s ${WW.ease}, background-color .2s`,
        '&:focus-visible': { outline: `2px solid ${WW.lilac}` },
        '@media (hover:hover) and (pointer:fine)': {
          '&:hover': {
            background: WW.raised,
            transform: 'translateY(-8px)',
          },
        },
        '@media (prefers-reduced-motion: reduce)': {
          transition: 'none',
          transform: 'none !important',
        },
      }}
    >
      <Box sx={{ position: 'relative' }}>
        <WwCover
          src={span.coverUrl}
          title={span.title}
          color={span.color}
          width="100%"
          radius={10}
          sx={{ boxShadow: '0 10px 24px rgba(0,0,0,.45)' }}
        />
        <Box
          aria-hidden="true"
          sx={{
            position: 'absolute',
            top: 8,
            right: 8,
            width: 14,
            height: 14,
            borderRadius: '50%',
            background: WW_STATUS[status],
            border: '3px solid rgba(10,10,10,.85)',
            boxSizing: 'content-box',
          }}
        />
      </Box>
      <Box
        sx={{
          mt: 1.5,
          minHeight: 40,
          fontSize: 16,
          fontWeight: 600,
          lineHeight: 1.25,
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}
      >
        {span.title}
      </Box>
      <Box sx={{ mt: 0.5, fontSize: 14, color: WW.soft, ...oneLine }}>
        {span.author}
      </Box>
      <Box sx={{ mt: 0.25, fontSize: 14, color: WW.mute, ...oneLine }}>
        {dates}
      </Box>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, mt: 1.25 }}>
        <WwStatus status={status}>
          {span.endUnknown
            ? t('book.rating.status.read')
            : t(
                span.days === 1
                  ? 'profile.timeline.day'
                  : 'profile.timeline.days',
                { count: span.days }
              )}
        </WwStatus>
        {span.pagesPerDay > 0 && (
          <WwStatus status="WANT_TO_READ">
            {span.pagesPerDay} {t('profile.timeline.stats.pagesPerDay')}
          </WwStatus>
        )}
      </Box>
    </Box>
  );
};
