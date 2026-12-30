'use client';

import { pageSx } from '@/app/components/ww/tokens';
import { WwBone } from '@/app/components/ww/WwBone';
import { WwSection } from '@/app/components/ww/WwSection';
import type { BookList } from '@/domain/list.model';
import type { UserProfileBook } from '@/domain/user.model';
import { useTranslation } from '@/hooks/useTranslation';
import { Box } from '@mui/material';
import { UUID } from 'crypto';
import React, { Suspense, useEffect, useRef } from 'react';
import { PROFILE_TABS, resolveProfileTab } from '../../utils/profileTabs';
import { ProfileActivity } from '../Activity/ProfileActivity';
import { ProfileHallOfFame } from '../HallOfFame/ProfileHallOfFame';
import { LibraryBar } from '../Library/LibraryBar';
import { LibraryView } from '../Library/LibraryView';
import { ProfileHero } from '../ProfileHero/ProfileHero';
import {
  PROFILE_PANEL_ID,
  ProfileTabs,
  profileTabId,
} from '../ProfileTabs/ProfileTabs';
import { ListCardBones } from '@/app/components/ww/skeletons/ListCardBones';
import { ReadingNow } from '../ReadingNow/ReadingNow';
import { ProfileStats } from '../ProfileStats/ProfileStats';
import type {
  ProfileFilterOptions,
  ProfileFilters,
  ProfileFiltersActions,
  ProfileUser,
  ViewType,
} from '../../utils/profileTypes';

const ListsTab = React.lazy(() =>
  import('../ListsTab/ListsTab').then((m) => ({ default: m.ListsTab }))
);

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

/** The shelf, and under it one section at a time, as tabs. */
export const ProfileLayout: React.FC<ProfileLayoutProps> = ({
  user,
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
  const { t } = useTranslation();

  const isOwnProfile = !!editProps;
  const visitorLists = visitorProps?.lists ?? [];
  const showLists = isOwnProfile || visitorLists.length > 0;

  const active = resolveProfileTab(tab, showLists);

  // The tabs come after the shelf: a change of tab brings its content up.
  const panel = useRef<HTMLDivElement>(null);
  const shown = useRef<number>(PROFILE_TABS.LIBRARY);
  useEffect(() => {
    if (shown.current === active) return;
    shown.current = active;
    panel.current?.scrollIntoView({ block: 'start' });
  }, [active]);

  return (
    <Box sx={{ width: '100%' }}>
      <ProfileHero
        user={user}
        books={books}
        booksLoading={booksLoading}
        status={filters.status}
        statusOptions={filterOptions.statusOptions}
        onStatusChange={filters.handleStatusFilterChange}
        editProps={editProps}
        visitorProps={visitorProps}
      />

      <ProfileTabs
        active={active}
        showLists={showLists}
        onChange={onTabChange}
      />

      <Box
        ref={panel}
        role="tabpanel"
        id={PROFILE_PANEL_ID}
        aria-labelledby={profileTabId(active)}
        sx={{
          ...pageSx,
          // A short section must not pull the page up when it opens.
          minHeight: '100vh',
          pt: { xs: 5, md: 8 },
          pb: { xs: 14, md: 15 },
          display: 'flex',
          flexDirection: 'column',
          gap: { xs: 8, md: 12 },
          scrollMarginTop: { xs: 120, md: 132 },
        }}
      >
        {active === PROFILE_TABS.LIBRARY && (
          <>
            {isOwnProfile && <ReadingNow books={books} />}
            <WwSection
              id="biblioteca"
              title={t('profile.nav.library')}
              lead={
                booksLoading && books.length === 0 ? (
                  <WwBone w={300} h={27} />
                ) : (
                  t('profile.library.lead', { count: books.length })
                )
              }
            >
              {books.length > 0 && (
                <LibraryBar
                  filters={filters}
                  options={filterOptions}
                  resultsCount={filteredBooks.length}
                  view={view}
                  onViewChange={onViewChange}
                />
              )}
              <LibraryView
                books={books}
                filteredBooks={filteredBooks}
                loading={booksLoading}
                hasMore={hasMore}
                view={view}
                isOwnProfile={isOwnProfile}
                onClearFilters={filters.handleClearFilters}
              />
            </WwSection>
          </>
        )}
        {active === PROFILE_TABS.LISTS && (
          <WwSection id="listas" title={t('profile.nav.lists')}>
            <Suspense fallback={<ListCardBones />}>
              <ListsTab
                isOwnProfile={isOwnProfile}
                userId={user.id as string}
                visitorLists={visitorLists}
              />
            </Suspense>
          </WwSection>
        )}
        {active === PROFILE_TABS.HALL_OF_FAME && (
          <ProfileHallOfFame
            userId={user.id as string}
            library={books}
            libraryLoading={booksLoading}
            canEdit={isOwnProfile}
          />
        )}
        {active === PROFILE_TABS.STATS && (
          <ProfileStats books={books} booksLoading={booksLoading} />
        )}
        {active === PROFILE_TABS.ACTIVITY && (
          <WwSection id="actividad" title={t('profile.nav.activity')}>
            <ProfileActivity
              profileId={user.id as UUID}
              username={user.username}
              library={books}
            />
          </WwSection>
        )}
      </Box>
    </Box>
  );
};
