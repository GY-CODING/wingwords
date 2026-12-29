import AnimatedAlert from '@/app/components/atoms/Alert/Alert';
import { BooksSearchBar } from '@/app/books/components/BooksSearchBar/BooksSearchBar';
import { WwButton } from '@/app/components/ww/WwButton';
import { WW } from '@/app/components/ww/tokens';
import { User } from '@/domain/friend.model';
import { useTranslation } from '@/lib/i18n/I18nProvider';
import { ESeverity } from '@/utils/constants/ESeverity';
import { Box } from '@mui/material';
import { PersonCard } from '../PersonCard/PersonCard';

interface DiscoverTabProps {
  search: string;
  users: User[];
  isAddingFriend: boolean;
  successMessage: boolean;
  errorMessage: boolean;
  onSearchChange: (search: string) => void;
  onAddFriend: (userId: string) => void;
  setSuccessMessage: (success: boolean) => void;
  setErrorMessage: (error: boolean) => void;
}

export function DiscoverTab({
  search,
  users,
  successMessage,
  errorMessage,
  onSearchChange,
  onAddFriend,
  setSuccessMessage,
  setErrorMessage,
}: DiscoverTabProps) {
  const { t } = useTranslation();
  return (
    <Box
      sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
    >
      <BooksSearchBar
        value={search}
        onChange={onSearchChange}
        placeholder={t('community.discover.search.placeholder')}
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
        {users.length === 0 ? (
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
              ? t('community.discover.noResults')
              : t('community.discover.empty')}
          </Box>
        ) : (
          users.map((user) => (
            <PersonCard key={user.id} person={user}>
              {user.isFriend ? (
                <Box
                  component="span"
                  sx={{ px: 1, fontSize: 15, color: WW.lilac }}
                >
                  {t('community.discover.friendBadge')}
                </Box>
              ) : (
                <WwButton
                  size="sm"
                  variant="soft"
                  onClick={() => onAddFriend(user.id)}
                >
                  {t('profile.hero.addFriend')}
                </WwButton>
              )}
            </PersonCard>
          ))
        )}
      </Box>

      <AnimatedAlert
        open={successMessage}
        message={t('community.discover.requestSent')}
        onClose={() => setSuccessMessage(false)}
        severity={ESeverity.SUCCESS}
      />
      <AnimatedAlert
        open={errorMessage}
        message={t('community.discover.requestError')}
        onClose={() => setErrorMessage(false)}
        severity={ESeverity.ERROR}
      />
    </Box>
  );
}
