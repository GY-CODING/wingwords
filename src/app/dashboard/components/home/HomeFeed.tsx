'use client';

import { FriendStrip } from '@/app/components/ww/FriendStrip';
import {
  FeedItemBone,
  FriendStripBone,
} from '@/app/components/ww/skeletons/FeedBones';
import { WwPills } from '@/app/components/ww/WwPills';
import { WwSection } from '@/app/components/ww/WwSection';
import { cardSx, WW } from '@/app/components/ww/tokens';
import { WwButton } from '@/app/components/ww/WwButton';
import { useActivityLike } from '@/hooks/activities/useActivityLike';
import { FriendActivity } from '@/hooks/activities/useFriendsActivityFeed';
import { ActivityLook, readBookKey } from '@/domain/activityLook.model';
import { useTranslation } from '@/lib/i18n/I18nProvider';
import { Box } from '@mui/material';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  activeFriends,
  FeedFilter,
  matchesFeedFilter,
} from '../../utils/homeData';
import { FeedItem } from './FeedItem';

interface HomeFeedProps {
  activities: FriendActivity[];
  looks: Record<string, ActivityLook>;
  isLoading: boolean;
  currentUserId?: string;
  loadMore?: () => void;
  hasNext?: boolean;
  isLoadingMore?: boolean;
}

export const HomeFeed: React.FC<HomeFeedProps> = ({
  activities,
  looks,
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

  const waiting = isLoading && activities.length === 0;

  const friends = useMemo(() => activeFriends(activities, 12), [activities]);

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
      heading="h1"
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
      {waiting && (
        <Box sx={{ mt: -2, mb: 2 }}>
          <FriendStripBone />
        </Box>
      )}
      {friends.length > 1 && (
        <Box sx={{ mt: -2, mb: 2 }}>
          <FriendStrip people={friends} label={t('dashboard.friends.recent')} />
        </Box>
      )}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.75 }}>
        {waiting
          ? Array.from({ length: 4 }, (_, i) => <FeedItemBone key={i} />)
          : shown.map((a) => (
              <FeedItem
                key={a.activityId ?? `${a.userId}-${String(a.date)}`}
                activity={a}
                look={looks[readBookKey(a)]}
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
        {isLoadingMore && <FeedItemBone />}
      </Box>
    </WwSection>
  );
};
