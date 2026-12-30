import AnimatedAlert from '@/app/components/atoms/Alert/Alert';
import { BooksSearchBar } from '@/app/books/components/BooksSearchBar/BooksSearchBar';
import { RemoveFriendButton } from '@/app/components/ww/RemoveFriendButton';
import { cardSx, WW } from '@/app/components/ww/tokens';
import { WwBone } from '@/app/components/ww/WwBone';
import { Friend } from '@/domain/friend.model';
import { useTranslation } from '@/lib/i18n/I18nProvider';
import { ESeverity } from '@/utils/constants/ESeverity';
import { Box } from '@mui/material';
import { useMemo, useState } from 'react';
import { PersonCard } from '../PersonCard/PersonCard';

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
}: FriendsTabProps) {
  const [search, setSearch] = useState('');
  const { t } = useTranslation();

  const filteredFriends = useMemo(() => {
    if (!data) return [];
    return data.filter((friend) =>
      friend.username.toLowerCase().includes(search.toLowerCase())
    );
  }, [data, search]);

  return (
    <Box
      sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
    >
      <BooksSearchBar
        value={search}
        onChange={setSearch}
        placeholder={t('community.friends.search.placeholder')}
      />

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0, 1fr)',
            sm: 'repeat(2, minmax(0, 1fr))',
            lg: 'repeat(3, minmax(0, 1fr))',
          },
          gap: 2,
          width: '100%',
          mt: 3,
        }}
      >
        {isLoading || !data ? (
          Array.from({ length: 6 }, (_, i) => (
            <Box
              key={i}
              sx={{
                ...cardSx,
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                p: 2,
              }}
            >
              <WwBone w={64} h={64} r="50%" />
              <WwBone h={20} w={i % 2 ? '45%' : '58%'} />
            </Box>
          ))
        ) : filteredFriends.length === 0 ? (
          <Box
            component="p"
            sx={{
              gridColumn: '1 / -1',
              m: 0,
              py: 4,
              textAlign: 'center',
              fontFamily: WW.serif,
              fontSize: 20,
              color: WW.soft,
            }}
          >
            {search
              ? t('community.friends.noResults')
              : t('community.friends.empty')}
          </Box>
        ) : (
          filteredFriends.map((friend) => (
            <PersonCard key={friend.id} person={friend}>
              <RemoveFriendButton
                name={friend.username}
                disabled={isLoadingDelete}
                onRemove={() => void handleDeleteFriend(friend.id)}
              />
            </PersonCard>
          ))
        )}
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
    </Box>
  );
}
