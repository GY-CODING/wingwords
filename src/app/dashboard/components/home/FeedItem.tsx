'use client';

import { WwAvatar } from '@/app/components/ww/WwAvatar';
import { WwCover } from '@/app/components/ww/WwCover';
import { WwStars } from '@/app/components/ww/WwStars';
import { hoverCardSx, pressSx, WW } from '@/app/components/ww/tokens';
import { extractRating, extractReview } from '@/domain/activity.model';
import { FriendActivity } from '@/hooks/activities/useFriendsActivityFeed';
import {
  formatRelativeDateI18n,
  translateActivityMessage,
} from '@/hooks/activities/utils/activityHelpers';
import { useTranslation } from '@/lib/i18n/I18nProvider';
import { Box } from '@mui/material';
import Link from 'next/link';
import React, { useState } from 'react';
import { activityTitle, splitActivityText } from '../../utils/homeData';

interface FeedItemProps {
  activity: FriendActivity;
  coverUrl?: string;
  currentUserId?: string;
  onLike: (activityId: string, profileId: string) => Promise<string[] | null>;
}

export const FeedItem = React.memo<FeedItemProps>(
  ({ activity, coverUrl, currentUserId, onLike }) => {
    const { t, locale } = useTranslation();
    const [likes, setLikes] = useState<string[]>(activity.likes ?? []);
    const [busy, setBusy] = useState(false);
    const [popped, setPopped] = useState(false);
    const liked = !!currentUserId && likes.includes(currentUserId);

    const name = activity.username ?? t('dashboard.activity.someone');
    const title = activityTitle(activity.message);
    const parts = splitActivityText(
      translateActivityMessage(activity.message, t),
      activity.username,
      title
    );
    const rating = extractRating(activity.message);
    const review = extractReview(activity.message);
    const userHref = `/users/${activity.userId || activity.profileId}`;

    const toggle = async () => {
      if (!currentUserId || busy) return;
      setBusy(true);
      setPopped(!liked);
      const before = likes;
      setLikes(
        liked
          ? likes.filter((id) => id !== currentUserId)
          : [...likes, currentUserId]
      );
      const result = await onLike(activity.activityId, activity.profileId);
      setLikes(result ?? before);
      setBusy(false);
    };

    return (
      <Box
        component="article"
        sx={{
          ...hoverCardSx,
          display: 'grid',
          gridTemplateColumns: {
            xs: '40px minmax(0,1fr) 52px',
            sm: '48px minmax(0,1fr) 64px',
          },
          gap: { xs: 1.5, sm: 2.25 },
          alignItems: 'start',
          p: { xs: 2, sm: 2.5 },
        }}
      >
        <Box
          component={Link}
          href={userHref}
          aria-label={name}
          sx={{ borderRadius: '50%', ...pressSx }}
        >
          <WwAvatar name={name} src={activity.userPicture} size={44} />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Box
            component="p"
            sx={{
              m: 0,
              fontFamily: WW.serif,
              fontSize: { xs: 16, sm: 18 },
              lineHeight: 1.45,
              color: WW.ink,
            }}
          >
            {parts.who && (
              <Box
                component={Link}
                href={userHref}
                sx={{
                  fontWeight: 600,
                  color: WW.ink,
                  textDecoration: 'none',
                  '&:hover': { color: WW.lilac },
                }}
              >
                {parts.who}
              </Box>
            )}
            {parts.before}
            {parts.title && (
              <Box
                component={activity.bookId ? Link : 'em'}
                href={activity.bookId ? `/books/${activity.bookId}` : undefined}
                sx={{
                  fontStyle: 'italic',
                  color: WW.lavender,
                  textDecoration: 'none',
                  '&:hover': { color: WW.lilac },
                }}
              >
                {parts.title}
              </Box>
            )}
            {parts.after}
          </Box>
          {review && (
            <Box
              component="p"
              sx={{
                m: '10px 0 0',
                fontFamily: WW.serif,
                fontSize: 17,
                fontStyle: 'italic',
                lineHeight: 1.5,
                color: WW.soft,
              }}
            >
              «{review}»
            </Box>
          )}
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 1.75,
              mt: 1.5,
            }}
          >
            {rating !== null && (
              <WwStars value={rating} label={t('ww.rating.of5', { rating })} />
            )}
            <Box
              component="span"
              sx={{ fontFamily: WW.serif, fontSize: 14, color: WW.faint }}
            >
              {formatRelativeDateI18n(activity.date, locale)}
            </Box>
            <Box
              component="button"
              type="button"
              onClick={toggle}
              aria-pressed={liked}
              aria-label={t('dashboard.feed.likeCount', {
                count: likes.length,
              })}
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.75,
                minHeight: 36,
                px: 1.5,
                borderRadius: '14px',
                border: 0,
                background: liked ? 'rgba(147,51,234,.2)' : WW.raised,
                color: liked ? WW.lavender : WW.soft,
                font: `14px ${WW.serif}`,
                cursor: currentUserId ? 'pointer' : 'default',
                ...pressSx,
              }}
            >
              <svg
                className={popped && liked ? 'ww-pop' : undefined}
                width="16"
                height="16"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"
                  fill={liked ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </svg>
              {likes.length}
            </Box>
          </Box>
        </Box>
        {activity.bookId ? (
          <Box
            component={Link}
            href={`/books/${activity.bookId}`}
            aria-label={title ?? ''}
            sx={{ ...pressSx, borderRadius: '5px' }}
          >
            <WwCover src={coverUrl} title={title ?? ''} width="100%" />
          </Box>
        ) : (
          <span />
        )}
      </Box>
    );
  }
);

FeedItem.displayName = 'FeedItem';
