'use client';

import { LikeHeart } from '@/app/components/ww/LikeHeart';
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
import type { ActivityLook } from '@/domain/activityLook.model';
import { useTranslation } from '@/lib/i18n/I18nProvider';
import { Box } from '@mui/material';
import Link from 'next/link';
import React, { useState } from 'react';
import { activityTitle, splitActivityText } from '../../utils/homeData';

interface FeedItemProps {
  activity: FriendActivity;
  /** The book in the edition the friend reads. */
  look?: ActivityLook;
  currentUserId?: string;
  onLike: (activityId: string, profileId: string) => Promise<string[] | null>;
}

export const FeedItem = React.memo<FeedItemProps>(
  ({ activity, look, currentUserId, onLike }) => {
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
    const shownTitle = look?.title || title || '';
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
            xs: '44px minmax(0,1fr) 68px',
            sm: '56px minmax(0,1fr) 92px',
          },
          gap: { xs: 1.5, sm: 2.25 },
          alignItems: 'start',
          p: { xs: 2, sm: 3 },
        }}
      >
        <Box
          component={Link}
          href={userHref}
          aria-label={name}
          sx={{ borderRadius: '50%', textDecoration: 'none', ...pressSx }}
        >
          <WwAvatar
            name={name}
            src={activity.userPicture}
            size={52}
            sx={{ width: { xs: 44, sm: 52 }, height: { xs: 44, sm: 52 } }}
          />
        </Box>
        <Box
          sx={{
            minWidth: 0,
            alignSelf: 'stretch',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box
            component="p"
            sx={{
              m: 0,
              fontFamily: WW.serif,
              fontSize: { xs: 17, sm: 20 },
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
                {shownTitle}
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
                fontSize: { xs: 16, sm: 18 },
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
              gap: { xs: 1, sm: 1.75 },
              mt: 'auto',
              pt: 2,
            }}
          >
            {rating !== null && (
              <WwStars value={rating} label={t('ww.rating.of5', { rating })} />
            )}
            <Box
              component="span"
              sx={{ fontFamily: WW.serif, fontSize: 15, color: WW.mute }}
            >
              {formatRelativeDateI18n(activity.date, locale)}
            </Box>
            <Box sx={{ ml: 'auto' }}>
              <LikeHeart
                count={likes.length}
                liked={liked}
                popped={popped}
                disabled={!currentUserId}
                ariaPressed={liked}
                onClick={toggle}
                label={t('dashboard.feed.likeCount', { count: likes.length })}
              />
            </Box>
          </Box>
        </Box>
        {activity.bookId ? (
          <Box
            component={Link}
            href={`/books/${activity.bookId}`}
            aria-label={shownTitle}
            sx={{ ...pressSx, borderRadius: '5px' }}
          >
            <WwCover src={look?.coverUrl} title={shownTitle} width="100%" />
          </Box>
        ) : (
          <span />
        )}
      </Box>
    );
  }
);

FeedItem.displayName = 'FeedItem';
