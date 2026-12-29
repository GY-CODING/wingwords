import AnimatedAlert from '@/app/components/atoms/Alert/Alert';
import FriendCard from '@/app/components/atoms/FriendCard/FriendCard';
import FriendCardSkeleton from '@/app/components/atoms/FriendCard/FriendCardSkeleton';
import { Friend } from '@/domain/friend.model';
import { ESeverity } from '@/utils/constants/ESeverity';
import { lora } from '@/utils/fonts/fonts';
import { useTranslation } from '@/lib/i18n/I18nProvider';
import { Box, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import { bigMedia } from '@/utils/layout/bigScreen';
import { range } from '@/utils/functions/range';
import { CommunityTabLayout } from '../CommunityTabLayout/CommunityTabLayout';

interface FriendsTabProps {
  data: Friend[] | undefined;
  isLoading: boolean;
  isLoadingDelete: boolean;
  errorDelete: Error | null;
  isSuccessDelete: boolean;
  handleDeleteFriend: (friendId: string) => Promise<void>;
  setErrorDelete: (error: Error | null) => void;
  setIsSuccessDelete: (success: boolean) => void;
}

export function FriendsTab({
  data,
  isLoading,
  isLoadingDelete,
  errorDelete,
  isSuccessDelete,
  handleDeleteFriend,
  setErrorDelete,
  setIsSuccessDelete,
}: Readonly<FriendsTabProps>) {
  const [search, setSearch] = useState('');
  const { t } = useTranslation();

  const filteredFriends = useMemo(() => {
    if (!data) return [];
    return data.filter((friend) =>
      friend.username.toLowerCase().includes(search.toLowerCase())
    );
  }, [data, search]);

  const renderFriends = () => {
    if (isLoading || !data) {
      return (
        <>
          {range(4).map((i) => (
            <FriendCardSkeleton key={i} />
          ))}
        </>
      );
    }
    if (filteredFriends.length === 0) {
      return (
        <Box
          sx={{
            gridColumn: '1 / -1',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Typography
            sx={{
              fontFamily: lora.style.fontFamily,
              color: 'white',
              fontSize: '1.5rem',
              mt: 2,
            }}
          >
            {search
              ? t('community.friends.noResults')
              : t('community.friends.empty')}
          </Typography>
        </Box>
      );
    }
    return (
      <>
        {filteredFriends.map((friend: Friend) => (
          <FriendCard
            key={friend.id}
            friend={friend}
            isDeleteLoading={isLoadingDelete}
            handleDeleteFriend={handleDeleteFriend}
          />
        ))}
      </>
    );
  };

  return (
    <CommunityTabLayout
      placeholder={t('community.friends.search.placeholder')}
      search={search}
      onSearchChange={setSearch}
    >
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            md: 'repeat(2, 1fr)',
          },
          gap: '0.75rem',
          width: '100%',
          maxWidth: '900px',
          [bigMedia(1700)]: {
            maxWidth: 'none',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          },
        }}
      >
        {renderFriends()}
      </Box>

      <AnimatedAlert
        open={isSuccessDelete}
        onClose={() => setIsSuccessDelete(false)}
        severity={ESeverity.SUCCESS}
        message={t('community.friends.deleteSuccess')}
      />
      <AnimatedAlert
        open={!!errorDelete}
        onClose={() => setErrorDelete(null)}
        severity={ESeverity.ERROR}
        message={t('community.friends.deleteError')}
      />
    </CommunityTabLayout>
  );
}
