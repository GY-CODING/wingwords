'use client';

import { Box, Container } from '@mui/material';
import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useProfile } from '@/hooks/useProfile';
import { BooksTab } from '../BooksTab/BooksTab';
import { CompactBooksFilter } from '../BooksFilter/CompactBooksFilter';
import {
  ProfileHeader,
  type ProfileHeaderProps,
} from '../ProfileHeader/ProfileHeader';
import { ProfileSideHeader } from '../ProfileSideColumn/ProfileSideHeader';
import { ProfileSideTabs } from '../ProfileSideColumn/ProfileSideTabs';
import { ProfileNavigation } from '../ProfileNavigation/ProfileNavigation';
import { ProfileTabContent } from '../ProfileTabContent/ProfileTabContent';
import type {
  ProfileUser,
  ProfileFilters,
  ProfileFiltersActions,
  ProfileFilterOptions,
  ViewType,
} from '../../utils/profileTypes';
import type { UserProfileBook } from '@/domain/user.model';
import type { BookList } from '@/domain/list.model';
import {
  PROFILE_TABS,
  profileTabHref,
  resolveProfileTab,
} from '../../utils/profileTabs';
import {
  HEADER_HEIGHT_VAR,
  ULTRAWIDE,
  ULTRAWIDE_WIDTH,
} from '@/utils/layout/bigScreen';
import {
  PROFILE_BIG_COLUMNS,
  PROFILE_BIG_ZOOM,
  PROFILE_MAX_WIDTH,
  PROFILE_SIDE_WIDTH,
  PROFILE_TWO_COLUMNS,
} from '../../utils/profileLayout';

export interface ProfileEditProps {
  friendsCount: number;
  isLoadingFriends: boolean;
  biography: string;
  isEditingBiography: boolean;
  isLoadingBiography: boolean;
  onBiographyChange: (bio: string) => void;
  onBiographySave: () => void;
  onBiographyCancel: () => void;
  onEditProfile: () => void;
  onImportGoodreads?: () => void;
}

export interface ProfileVisitorProps {
  isFriend: boolean;
  isAddingFriend: boolean;
  isRemovingFriend: boolean;
  onAddFriend: () => void;
  onRemoveFriend: () => void;
  /** Public lists of the visited profile. */
  lists: BookList[];
}

interface ProfileLayoutProps {
  user: ProfileUser;
  basePath: string;
  books: UserProfileBook[];
  booksLoading: boolean;
  hasMore: boolean;
  filters: ProfileFilters & ProfileFiltersActions;
  filterOptions: ProfileFilterOptions;
  filteredBooks: UserProfileBook[];
  view: ViewType;
  onViewChange: (view: ViewType) => void;
  tab: number;
  onTabChange: (tab: number) => void;
  editProps?: ProfileEditProps;
  visitorProps?: ProfileVisitorProps;
}

const noop = () => {};

export const ProfileLayout: React.FC<ProfileLayoutProps> = ({
  user,
  basePath,
  books,
  booksLoading,
  hasMore,
  filters,
  filterOptions,
  filteredBooks,
  view,
  onViewChange,
  tab,
  onTabChange,
  editProps,
  visitorProps,
}) => {
  const isOwnProfile = !!editProps;
  const visitorLists = visitorProps?.lists ?? [];
  const showListsTab = isOwnProfile || visitorLists.length > 0;
  const activeTab = resolveProfileTab(tab, showListsTab);
  const router = useRouter();

  // A link to the Lists tab of a profile without public lists lands on the next tab.
  useEffect(() => {
    if (activeTab === tab) return;
    router.replace(profileTabHref(basePath, activeTab));
    onTabChange(activeTab);
  }, [activeTab, tab, basePath, router, onTabChange]);
  // Hall of Fame lives in the profile, not in each book.
  const { profile } = useProfile(user.id as string);
  const hallOfFameCount = profile?.hallOfFame?.books.length ?? 0;

  const headerProps: ProfileHeaderProps = {
    user,
    books,
    isLoadingBooks: booksLoading,
    canEdit: isOwnProfile,
    friendsCount: editProps?.friendsCount ?? 0,
    isLoadingFriends: editProps?.isLoadingFriends ?? false,
    biography: editProps?.biography ?? user.biography ?? '',
    isEditingBiography: editProps?.isEditingBiography ?? false,
    isLoadingBiography: editProps?.isLoadingBiography ?? false,
    onEditProfile: editProps?.onEditProfile ?? noop,
    onBiographyChange: editProps?.onBiographyChange ?? noop,
    onBiographySave: editProps?.onBiographySave ?? noop,
    onBiographyCancel: editProps?.onBiographyCancel ?? noop,
    onImportGoodreads: editProps?.onImportGoodreads,
    isFriend: visitorProps?.isFriend,
    isAddingFriend: visitorProps?.isAddingFriend,
    isRemovingFriend: visitorProps?.isRemovingFriend,
    onAddFriend: visitorProps?.onAddFriend,
    onRemoveFriend: visitorProps?.onRemoveFriend,
  };

  return (
    <Container
      maxWidth={false}
      sx={{
        mt: { xs: 0, md: 0 },
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-start',
        minHeight: 'calc(100vh - 64px)',
        height: '100%',
        borderRadius: 0,
        boxShadow: 'none',
        paddingTop: { xs: 2, md: 4 },
        overflowY: 'auto',
        overflowX: 'hidden',
        // An overflow container would stop the side column from sticking.
        [PROFILE_TWO_COLUMNS]: { overflow: 'visible' },
      }}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: 1200,
          mx: 'auto',
          '@media (min-width: 1700px)': { maxWidth: PROFILE_MAX_WIDTH },
          // Ultrawide: a centred column instead of the whole width.
          [ULTRAWIDE]: { maxWidth: ULTRAWIDE_WIDTH },
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          height: '100%',
          [PROFILE_TWO_COLUMNS]: {
            display: 'grid',
            gridTemplateColumns: `${PROFILE_SIDE_WIDTH} minmax(0, 1fr)`,
            columnGap: 'clamp(24px, 2vw, 48px)',
            alignItems: 'start',
          },
          ...PROFILE_BIG_COLUMNS,
        }}
      >
        {/* Two columns (landscape): header and tabs on the left. */}
        <Box
          sx={{
            display: 'none',
            [PROFILE_TWO_COLUMNS]: {
              display: 'flex',
              flexDirection: 'column',
              gap: 1.75,
              position: 'sticky',
              top: `calc(${HEADER_HEIGHT_VAR} + 8px)`,
              maxHeight: `calc(100vh - ${HEADER_HEIGHT_VAR} - 24px)`,
              overflowY: 'auto',
              scrollbarWidth: 'none',
            },
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 1.75,
              ...PROFILE_BIG_ZOOM,
            }}
          >
            <ProfileSideHeader {...headerProps} />
            <ProfileSideTabs
              activeTab={activeTab}
              onTabChange={onTabChange}
              booksCount={books.length}
              hallOfFameCount={hallOfFameCount}
              basePath={basePath}
              showListsTab={showListsTab}
            />
          </Box>
        </Box>

        <Box sx={{ [PROFILE_TWO_COLUMNS]: { display: 'none' } }}>
          <ProfileHeader {...headerProps} />
        </Box>

        <Box
          sx={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            mt: 0,
            minHeight: 0,
            // Lets the library toolbar stick on top while the books scroll.
            [PROFILE_TWO_COLUMNS]: { overflow: 'visible' },
          }}
        >
          <ProfileNavigation
            activeTab={activeTab}
            onTabChange={onTabChange}
            booksCount={books.length}
            hallOfFameCount={hallOfFameCount}
            basePath={basePath}
            showListsTab={showListsTab}
          >
            {activeTab === PROFILE_TABS.LIBRARY && (
              <CompactBooksFilter
                statusOptions={filterOptions.statusOptions}
                statusFilter={filters.status}
                authorOptions={filterOptions.authorOptions}
                seriesOptions={filterOptions.seriesOptions}
                authorFilter={filters.author}
                seriesFilter={filters.series}
                ratingFilter={filters.rating}
                search={filters.search}
                onStatusChange={filters.handleStatusFilterChange}
                onAuthorChange={filters.handleAuthorFilterChange}
                onSeriesChange={filters.handleSeriesFilterChange}
                onRatingChange={filters.handleRatingFilterChange}
                onSearchChange={filters.handleSearchChange}
                resultsCount={filteredBooks.length}
                orderBy={filters.orderBy}
                orderDirection={filters.orderDirection}
                onOrderByChange={filters.handleOrderByChange}
                onOrderDirectionChange={filters.handleOrderDirectionChange}
                view={view}
                onViewChange={onViewChange}
                isOwnProfile={isOwnProfile}
              />
            )}
          </ProfileNavigation>

          {/* Same room under every tab; on mobile, clear of the bottom bar. */}
          <Box
            sx={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              pb: { xs: 12, md: 8 },
            }}
          >
            <ProfileTabContent
              tab={activeTab}
              userId={user.id as string}
              books={books}
              booksLoading={booksLoading}
              isOwnProfile={isOwnProfile}
              visitorLists={visitorLists}
            >
              <BooksTab
                books={books}
                filteredBooks={filteredBooks}
                loading={booksLoading}
                hasMore={hasMore}
                filterOptions={filterOptions}
                filters={filters}
                view={view}
                onViewChange={onViewChange}
              />
            </ProfileTabContent>
          </Box>
        </Box>
      </Box>
    </Container>
  );
};
