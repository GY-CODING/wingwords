import { lora } from '@/utils/fonts/fonts';
import { Box, CircularProgress } from '@mui/material';
import React, { Suspense } from 'react';
import { HallOfFameSkeleton } from '../../../components/molecules/HallOfFameSkeleton';
import StatsSkeleton from '../../../components/molecules/StatsSkeleton';
import { UserProfileBook } from '@/domain/user.model';
import type { UUID } from 'node:crypto';
import { BookList } from '@/domain/list.model';
import { PROFILE_TABS } from '../../utils/profileTabs';

const Stats = React.lazy(() => import('../../../components/organisms/Stats'));
const HallOfFame = React.lazy(
  () => import('../../../components/molecules/HallOfFame')
);
const ActivityTab = React.lazy(
  () => import('../../../components/molecules/activityTab')
);
const ListsTab = React.lazy(() =>
  import('../ListsTab/ListsTab').then((m) => ({
    default: m.ListsTab,
  }))
);

interface ProfileTabContentProps {
  tab: number;
  userId: string;
  books: UserProfileBook[];
  booksLoading: boolean;
  isOwnProfile?: boolean;
  visitorLists?: BookList[];
  children?: React.ReactNode;
}

export function ProfileTabContent({
  tab,
  userId,
  books,
  booksLoading,
  isOwnProfile = false,
  visitorLists,
  children,
}: Readonly<ProfileTabContentProps>) {
  if (tab === PROFILE_TABS.LIBRARY && children) {
    return <>{children}</>;
  }

  if (tab === PROFILE_TABS.LISTS) {
    return (
      <Box sx={{ mt: 4 }}>
        <Suspense fallback={<CircularProgress />}>
          <ListsTab
            isOwnProfile={isOwnProfile}
            userId={userId}
            visitorLists={visitorLists}
          />
        </Suspense>
      </Box>
    );
  }

  if (tab === PROFILE_TABS.HALL_OF_FAME) {
    return (
      <Box
        sx={{
          mt: 4,
          color: '#fff',
          fontFamily: lora.style.fontFamily,
          textAlign: 'center',
        }}
      >
        <Suspense fallback={<HallOfFameSkeleton />}>
          <HallOfFame userId={userId} />
        </Suspense>
      </Box>
    );
  }

  if (tab === PROFILE_TABS.STATS) {
    if (booksLoading) {
      return (
        <Box
          sx={{
            mt: 4,
            color: '#FFFFFF',
            fontFamily: lora.style.fontFamily,
            textAlign: 'center',
          }}
        >
          <StatsSkeleton />
        </Box>
      );
    }

    return (
      <Box
        sx={{
          mt: 4,
          color: '#FFFFFF',
          fontFamily: lora.style.fontFamily,
          textAlign: 'center',
        }}
      >
        <Suspense fallback={<StatsSkeleton />}>
          <Stats id={userId as UUID} books={books} booksLoading={false} />
        </Suspense>
      </Box>
    );
  }

  if (tab === PROFILE_TABS.ACTIVITY) {
    return (
      <Box
        sx={{
          mt: 4,
          color: '#FFFFFF',
          fontFamily: lora.style.fontFamily,
          textAlign: 'center',
        }}
      >
        <Suspense fallback={<CircularProgress />}>
          <ActivityTab id={userId as UUID} />
        </Suspense>
      </Box>
    );
  }

  return null;
}
