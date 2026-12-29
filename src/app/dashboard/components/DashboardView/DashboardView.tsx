'use client';

import { pageSx } from '@/app/components/ww/tokens';
import HardcoverBook from '@/domain/HardcoverBook';
import { User } from '@/domain/user.model';
import { FriendActivity } from '@/hooks/activities/useFriendsActivityFeed';
import { Box } from '@mui/material';
import React from 'react';
import { HomeAside } from '../home/HomeAside';
import { HomeFeed } from '../home/HomeFeed';
import { HomeHero } from '../home/HomeHero';

interface DashboardViewProps {
  user?: User;
  currentlyReadingBooks: HardcoverBook[];
  libraryBooks: HardcoverBook[];
  booksLoading: boolean;
  activities: FriendActivity[];
  activityCovers: Record<string, string>;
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
  activityCovers,
  activitiesLoading,
  activitiesLoadMore,
  activitiesHasNext,
  activitiesLoadingMore,
}) => (
  <Box sx={{ width: '100%' }}>
    <HomeHero
      books={currentlyReadingBooks}
      isLoading={booksLoading}
      name={user?.username ?? ''}
    />
    <Box
      sx={{
        ...pageSx,
        pt: { xs: 5, md: 9 },
        pb: { xs: 6, md: 15 },
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0,1fr)', lg: 'minmax(0,1fr) 380px' },
        gap: { xs: 5, md: 6 },
        alignItems: 'start',
      }}
    >
      <HomeFeed
        activities={activities}
        covers={activityCovers}
        isLoading={activitiesLoading}
        currentUserId={user?.id}
        loadMore={activitiesLoadMore}
        hasNext={activitiesHasNext}
        isLoadingMore={activitiesLoadingMore}
      />
      <Box sx={{ position: { lg: 'sticky' }, top: { lg: 96 } }}>
        <HomeAside books={libraryBooks} />
      </Box>
    </Box>
  </Box>
);
