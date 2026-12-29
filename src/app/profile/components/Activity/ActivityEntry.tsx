'use client';

import { WwCover } from '@/app/components/ww/WwCover';
import { WwStars } from '@/app/components/ww/WwStars';
import { WW } from '@/app/components/ww/tokens';
import {
  activityTitle,
  splitActivityText,
} from '@/app/dashboard/utils/homeData';
import { extractProgress, extractRating } from '@/domain/activity.model';
import { translateActivityMessage } from '@/hooks/activities/utils/activityHelpers';
import type { ProfileActivity } from '@/hooks/useActivities';
import { useTranslation } from '@/hooks/useTranslation';
import type { SceneBook } from '@/utils/three/sceneBooks';
import { Box } from '@mui/material';
import Link from 'next/link';
import React from 'react';

interface ActivityEntryProps {
  activity: ProfileActivity;
  username: string;
  book?: SceneBook;
  children: React.ReactNode;
}

/** What happened, next to the book it happened to. `children` is the like. */
export const ActivityEntry: React.FC<ActivityEntryProps> = ({
  activity,
  username,
  book,
  children,
}) => {
  const { t, locale } = useTranslation();
  const title = activityTitle(activity.message);
  const parts = splitActivityText(
    translateActivityMessage(activity.message, t),
    username,
    title
  );
  const progress = extractProgress(activity.message);
  const rating = extractRating(activity.message);

  return (
    <Box
      component="article"
      sx={{
        position: 'relative',
        display: 'grid',
        gridTemplateColumns: {
          xs: '72px minmax(0,1fr)',
          sm: '92px minmax(0,1fr) auto',
        },
        columnGap: { xs: 2, md: 3 },
        rowGap: 1,
        alignItems: 'center',
        p: { xs: 1.5, md: 2 },
        borderRadius: '24px',
        background: WW.surface,
        fontFamily: WW.serif,
        contentVisibility: 'auto',
        containIntrinsicSize: '100% 170px',
        transition: 'background-color .2s',
        '&:hover': { background: activity.bookId && WW.surfaceHover },
        '&:hover .entry-cover': {
          transform: 'perspective(600px) rotateY(-18deg) scale(1.04)',
        },
      }}
    >
      <Box
        className="entry-cover"
        sx={{
          alignSelf: 'start',
          transition: `transform .3s ${WW.ease}`,
          boxShadow: '0 12px 26px -8px rgba(0,0,0,.7)',
          '@media (prefers-reduced-motion: reduce)': {
            transform: 'none !important',
          },
        }}
      >
        <WwCover
          src={book?.imageUrl}
          title={title ?? ''}
          color={book?.color}
          width="100%"
        />
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Box
          component="p"
          sx={{
            m: 0,
            fontSize: { xs: 17, md: 20 },
            lineHeight: 1.4,
            color: WW.soft,
            overflowWrap: 'anywhere',
          }}
        >
          {parts.who}
          {parts.before}
          {activity.bookId && parts.title ? (
            <Box
              component={Link}
              href={`/books/${activity.bookId}`}
              sx={{
                color: WW.ink,
                fontWeight: 600,
                textDecoration: 'none',
                // The whole card opens the book; the heart stays above it.
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  inset: 0,
                  borderRadius: '24px',
                },
                '&:focus-visible': { outline: 'none' },
                '&:focus-visible::after': { outline: `2px solid ${WW.lilac}` },
              }}
            >
              {parts.title}
            </Box>
          ) : (
            parts.title
          )}
          {parts.after}
        </Box>
        {rating !== null && (
          <Box sx={{ mt: 1, lineHeight: 0 }}>
            <WwStars
              value={rating}
              size={22}
              label={t('ww.rating.of5', { rating })}
            />
          </Box>
        )}
        {progress !== null && (
          <Box
            sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 1.25 }}
          >
            <Box
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${progress} %`}
              sx={{
                flex: 1,
                maxWidth: 360,
                height: 8,
                borderRadius: '4px',
                background: WW.track,
                overflow: 'hidden',
              }}
            >
              <Box
                sx={{
                  width: `${Math.min(100, progress)}%`,
                  height: '100%',
                  borderRadius: '4px',
                  background: WW.purple,
                }}
              />
            </Box>
            <Box
              component="span"
              sx={{ fontSize: 16, fontWeight: 600, color: WW.ink }}
            >
              {progress} %
            </Box>
          </Box>
        )}
        <Box
          component="time"
          dateTime={activity.date}
          sx={{ display: 'block', mt: 1, fontSize: 15, color: WW.mute }}
        >
          {new Date(activity.date).toLocaleDateString(locale, {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
          })}
        </Box>
      </Box>
      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          gridColumn: { xs: 2, sm: 'auto' },
        }}
      >
        {children}
      </Box>
    </Box>
  );
};
