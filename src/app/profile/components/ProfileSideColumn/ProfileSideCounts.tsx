import { UserProfileBook } from '@/domain/user.model';
import { useTranslation } from '@/hooks/useTranslation';
import { lora } from '@/utils/fonts/fonts';
import { EBookStatus } from '@gycoding/nebula';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import CancelIcon from '@mui/icons-material/Cancel';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import { Box, Skeleton, Typography } from '@mui/material';
import React from 'react';

interface ProfileSideCountsProps {
  books: UserProfileBook[];
  isLoading: boolean;
}

const countOf = (books: UserProfileBook[], statuses: string[]) =>
  books.filter((b) => statuses.includes(b.userData?.status as string)).length;

/** Four columns: icon and number, the name under it (as in the iPad header). */
export const ProfileSideCounts: React.FC<ProfileSideCountsProps> = ({
  books,
  isLoading,
}) => {
  const { t } = useTranslation();
  const columns = [
    {
      Icon: CheckCircleIcon,
      color: '#6ee7b7',
      label: t('profile.stats.read'),
      statuses: [EBookStatus.READ],
    },
    {
      Icon: MenuBookIcon,
      color: '#818cf8',
      label: t('profile.stats.reading'),
      statuses: [EBookStatus.READING],
    },
    {
      Icon: BookmarkIcon,
      color: '#fbbf24',
      label: t('profile.stats.wantToRead'),
      statuses: [EBookStatus.WANT_TO_READ],
    },
    // The back stores DNF as NOT_FINISHED.
    {
      Icon: CancelIcon,
      color: '#f87171',
      label: t('book.rating.status.notFinished'),
      statuses: ['NOT_FINISHED', 'DNF'],
    },
  ];

  return (
    <Box sx={{ display: 'flex', gap: 1 }}>
      {columns.map(({ Icon, color, label, statuses }) => (
        <Box
          key={label}
          sx={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '3px',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.6 }}>
            <Icon sx={{ fontSize: 15, color }} />
            {isLoading ? (
              <Skeleton
                variant="rounded"
                width={20}
                height={18}
                sx={{ bgcolor: 'rgba(255,255,255,0.06)' }}
              />
            ) : (
              <Typography
                sx={{
                  fontFamily: lora.style.fontFamily,
                  fontSize: 17,
                  fontWeight: 700,
                  color: '#fff',
                }}
              >
                {countOf(books, statuses)}
              </Typography>
            )}
          </Box>
          <Typography
            noWrap
            sx={{
              maxWidth: '100%',
              fontFamily: lora.style.fontFamily,
              fontSize: 12,
              color: 'rgba(255,255,255,0.5)',
            }}
          >
            {label}
          </Typography>
        </Box>
      ))}
    </Box>
  );
};
