'use client';
import React, { Suspense } from 'react';
import { useFriends } from '@/hooks/useFriends';
import { Box } from '@mui/material';
import { Friend } from '@/domain/friend.model';
import { FriendStrip } from '@/app/components/ww/FriendStrip';
import { PageHeroBone } from '@/app/components/ww/skeletons/PageHeroBone';
import { WwPills } from '@/app/components/ww/WwPills';
import { displaySx, pageSx, WW } from '@/app/components/ww/tokens';

import { useGyCodingUser } from '@/contexts/GyCodingUserContext';
import { useTranslation } from '@/lib/i18n/I18nProvider';
import { useUsersTab } from './hooks/useUsersTab';
import { useUserSearch } from './hooks/useUserSearch';
import { FriendsTab } from './components/FriendsTab/FriendsTab';
import { DiscoverTab } from './components/DiscoverTab/DiscoverTab';

interface CommunityHeroProps {
  tab: number;
  friends: Friend[];
  friendsCount: number;
  onTabChange: (t: number) => void;
}

function CommunityHero({
  tab,
  friends,
  friendsCount,
  onTabChange,
}: CommunityHeroProps) {
  const { t } = useTranslation();
  return (
    <Box
      component="section"
      aria-labelledby="community-title"
      sx={{ ...pageSx, pt: { xs: 5, md: 8 }, pb: { xs: 3, md: 4 } }}
    >
      <Box
        className="ww-in"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        {friends.length > 0 && (
          <Box sx={{ width: '100%', mb: 3 }}>
            <Box
              component="p"
              sx={{
                m: '0 0 4px',
                fontFamily: WW.serif,
                fontSize: 18,
                color: WW.soft,
              }}
            >
              {t('community.hero.yourFriends')}
            </Box>
            <FriendStrip
              centered
              label={t('community.hero.yourFriends')}
              people={friends.map((f) => ({
                id: f.id,
                name: f.username,
                picture: f.picture,
              }))}
            />
          </Box>
        )}
        <Box
          component="h1"
          id="community-title"
          sx={{
            ...displaySx,
            fontSize: { xs: 44, md: 'clamp(56px, 7vw, 96px)' },
            textWrap: 'balance',
          }}
        >
          {t('community.hero.title')}
        </Box>
        <Box
          component="p"
          sx={{
            m: '18px 0 28px',
            fontFamily: WW.serif,
            fontSize: { xs: 18, md: 21 },
            color: WW.soft,
            maxWidth: 620,
          }}
        >
          {t('community.hero.subtitle')}
        </Box>
        <WwPills
          label={t('community.hero.title')}
          value={tab}
          onChange={onTabChange}
          options={[
            { id: 0, label: t('community.tab.discover') },
            { id: 1, label: t('community.tab.friends'), count: friendsCount },
          ]}
        />
      </Box>
    </Box>
  );
}

function FriendsPageContent() {
  const { tab, setTab } = useUsersTab();
  const { user: currentUser } = useGyCodingUser();
  const {
    data,
    isLoading,
    handleDeleteFriend,
    isLoadingDelete,
    setErrorDelete,
    errorDelete,
    isSuccessDelete,
    setIsSuccessDelete,
    count,
  } = useFriends();

  const {
    search,
    setSearch,
    users,
    isAddingFriend,
    successMessage,
    setSuccessMessage,
    errorMessage,
    setErrorMessage,
    handleAddFriend,
  } = useUserSearch(currentUser?.id, data ?? []);

  return (
    <Box sx={{ width: '100%', pb: { xs: '100px', md: '120px' } }}>
      <CommunityHero
        tab={tab}
        friends={data ?? []}
        friendsCount={count}
        onTabChange={setTab}
      />

      <Box
        sx={{
          ...pageSx,
        }}
      >
        {tab === 0 && (
          <DiscoverTab
            search={search}
            users={users}
            isAddingFriend={isAddingFriend}
            successMessage={successMessage}
            errorMessage={errorMessage}
            onSearchChange={setSearch}
            onAddFriend={handleAddFriend}
            setSuccessMessage={setSuccessMessage}
            setErrorMessage={setErrorMessage}
          />
        )}
        {tab === 1 && (
          <FriendsTab
            data={data}
            isLoading={isLoading}
            isLoadingDelete={isLoadingDelete}
            errorDelete={errorDelete}
            isSuccessDelete={isSuccessDelete}
            handleDeleteFriend={handleDeleteFriend}
            setErrorDelete={setErrorDelete}
            setIsSuccessDelete={setIsSuccessDelete}
          />
        )}
      </Box>
    </Box>
  );
}

export default function FriendsPage() {
  return (
    <Suspense fallback={<PageHeroBone />}>
      <FriendsPageContent />
    </Suspense>
  );
}
