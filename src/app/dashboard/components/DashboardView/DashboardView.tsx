'use client';

import { pageSx } from '@/app/components/ww/tokens';
import { WwPills } from '@/app/components/ww/WwPills';
import HardcoverBook from '@/domain/HardcoverBook';
import { User } from '@/domain/user.model';
import { FriendActivity } from '@/hooks/activities/useFriendsActivityFeed';
import type { ActivityLook } from '@/domain/activityLook.model';
import { useTranslation } from '@/lib/i18n/I18nProvider';
import { Box } from '@mui/material';
import React, { useState } from 'react';
import { HomeAside } from '../home/HomeAside';
import { HomeFeed } from '../home/HomeFeed';

interface DashboardViewProps {
  user?: User;
  currentlyReadingBooks: HardcoverBook[];
  libraryBooks: HardcoverBook[];
  booksLoading: boolean;
  activities: FriendActivity[];
  activityLooks: Record<string, ActivityLook>;
  activitiesLoading: boolean;
  activitiesLoadMore?: () => void;
  activitiesHasNext?: boolean;
  activitiesLoadingMore?: boolean;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  currentlyReadingBooks,
  libraryBooks,
  booksLoading,
  activities,
  activityLooks,
  activitiesLoading,
  activitiesLoadMore,
  activitiesHasNext,
  activitiesLoadingMore,
}) => {
  const { t } = useTranslation();
  // Phones show one at a time: the feed never ends, so nothing fits below it.
  const [side, setSide] = useState<'friends' | 'you'>('friends');
  const only = (which: typeof side) => ({
    display: { xs: side === which ? 'block' : 'none', lg: 'block' },
  });

  return (
    <Box
      sx={{
        ...pageSx,
        pt: { xs: 3, md: 6 },
        pb: { xs: 6, md: 15 },
      }}
    >
      <Box sx={{ display: { lg: 'none' }, mb: 3 }}>
        <WwPills
          label={t('dashboard.side.label')}
          value={side}
          onChange={setSide}
          options={[
            { id: 'friends', label: t('dashboard.side.friends') },
            { id: 'you', label: t('dashboard.side.you') },
          ]}
        />
      </Box>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0,1fr)',
            lg: 'minmax(0,1fr) 380px',
          },
          gap: { xs: 5, lg: 6 },
        }}
      >
        <Box sx={{ minWidth: 0, ...only('friends') }}>
          <HomeFeed
            activities={activities}
            looks={activityLooks}
            isLoading={activitiesLoading}
            currentUserId={user?.id}
            loadMore={activitiesLoadMore}
            hasNext={activitiesHasNext}
            isLoadingMore={activitiesLoadingMore}
          />
        </Box>
        <Box
          sx={{
            minWidth: 0,
            ...only('you'),
            // Taller than the screen: it scrolls to its end and stays there
            // while the feed goes on.
            position: { lg: 'sticky' },
            bottom: { lg: 24 },
            alignSelf: { lg: 'end' },
            minHeight: { lg: 'calc(100vh - 144px)' },
          }}
        >
          <HomeAside
            books={libraryBooks}
            reading={currentlyReadingBooks}
            activities={activities}
            isLoading={booksLoading}
          />
        </Box>
      </Box>
    </Box>
  );
};
