'use client';

import { WwPills } from '@/app/components/ww/WwPills';
import { WwSection } from '@/app/components/ww/WwSection';
import { cardSx, WW } from '@/app/components/ww/tokens';
import { WwButton } from '@/app/components/ww/WwButton';
import { useActivityLike } from '@/hooks/activities/useActivityLike';
import { FriendActivity } from '@/hooks/activities/useFriendsActivityFeed';
import { useTranslation } from '@/lib/i18n/I18nProvider';
import { Box, Skeleton } from '@mui/material';
import React, { useEffect, useRef, useState } from 'react';
import { FeedFilter, matchesFeedFilter } from '../../utils/homeData';
import { FeedItem } from './FeedItem';

interface HomeFeedProps {
  activities: FriendActivity[];
  covers: Record<string, string>;
  isLoading: boolean;
  currentUserId?: string;
  loadMore?: () => void;
  hasNext?: boolean;
  isLoadingMore?: boolean;
}

export const HomeFeed: React.FC<HomeFeedProps> = ({
  activities,
  covers,
  isLoading,
  currentUserId,
  loadMore,
  hasNext,
  isLoadingMore,
}) => {
  const { t } = useTranslation();
  const { toggleLike } = useActivityLike();
  const [filter, setFilter] = useState<FeedFilter>('all');
  const sentinel = useRef<HTMLDivElement>(null);
  const shown = activities.filter((a) => matchesFeedFilter(a.message, filter));

  useEffect(() => {
    const el = sentinel.current;
    if (!el || !loadMore || !hasNext) return;
    const io = new IntersectionObserver(
      ([e]) => e.isIntersecting && loadMore(),
      { rootMargin: '600px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [loadMore, hasNext]);

  return (
    <WwSection
      id="feed-title"
      title={t('dashboard.feed.title')}
      size="md"
      action={
        <WwPills
          label={t('dashboard.feed.filter')}
          value={filter}
          onChange={setFilter}
          options={[
            { id: 'all', label: t('dashboard.feed.all') },
            { id: 'done', label: t('dashboard.feed.done') },
            { id: 'review', label: t('dashboard.feed.reviews') },
            { id: 'start', label: t('dashboard.feed.started') },
          ]}
        />
      }
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
        {isLoading && activities.length === 0
          ? Array.from({ length: 4 }, (_, i) => (
              <Skeleton
                key={i}
                variant="rounded"
                height={132}
                sx={{ bgcolor: WW.surface, borderRadius: '24px' }}
              />
            ))
          : shown.map((a) => (
              <FeedItem
                key={a.activityId ?? `${a.userId}-${String(a.date)}`}
                activity={a}
                coverUrl={a.bookId ? covers[a.bookId] : undefined}
                currentUserId={currentUserId}
                onLike={toggleLike}
              />
            ))}
        {!isLoading && shown.length === 0 && (
          <Box sx={{ ...cardSx, p: 4 }}>
            <Box
              component="p"
              sx={{ m: 0, fontFamily: WW.serif, fontSize: 20, color: WW.ink }}
            >
              {activities.length === 0
                ? t('dashboard.activity.empty')
                : t('dashboard.feed.noneOfKind')}
            </Box>
            {activities.length === 0 && (
              <>
                <Box
                  component="p"
                  sx={{
                    m: '8px 0 20px',
                    fontFamily: WW.serif,
                    fontSize: 17,
                    color: WW.soft,
                  }}
                >
                  {t('dashboard.activity.emptyHint')}
                </Box>
                <WwButton href="/users/community" variant="outline">
                  {t('dashboard.feed.findFriends')}
                </WwButton>
              </>
            )}
          </Box>
        )}
        <div ref={sentinel} />
        {isLoadingMore && (
          <Skeleton
            variant="rounded"
            height={132}
            sx={{ bgcolor: WW.surface, borderRadius: '24px' }}
          />
        )}
      </Box>
    </WwSection>
  );
};
