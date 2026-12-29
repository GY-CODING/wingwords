import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import { Box, Skeleton, Typography } from '@mui/material';
import Link from 'next/link';
import { UserAvatar } from '@/app/components/atoms/UserAvatar/UserAvatar';
import {
  ActivityLiker,
  useActivityLikers,
} from '@/hooks/activities/useActivityLikers';
import { useTranslation } from '@/hooks/useTranslation';
import { lora } from '@/utils/fonts/fonts';

const AVATAR_SIZE = 44;
const ROW = {
  display: 'flex',
  alignItems: 'center',
  gap: 1.5,
  px: 1.5,
  py: 1,
  borderRadius: '14px',
  textDecoration: 'none',
  color: 'inherit',
};

interface LikersListProps {
  likes: string[];
  onSelect: () => void;
}

export function LikersList({ likes, onSelect }: Readonly<LikersListProps>) {
  const { likers, isLoading } = useActivityLikers(likes);

  return (
    <Box component="ul" sx={{ listStyle: 'none', m: 0, p: 0 }}>
      {likers.map((liker) => (
        <li key={liker.id}>
          {!liker.user && isLoading ? (
            <LikerSkeleton />
          ) : (
            <LikerRow liker={liker} onSelect={onSelect} />
          )}
        </li>
      ))}
    </Box>
  );
}

function LikerRow({
  liker: { id, user },
  onSelect,
}: Readonly<{
  liker: ActivityLiker;
  onSelect: () => void;
}>) {
  const { t } = useTranslation();
  const name = user?.username ?? t('activity.likes.unknown');

  const content = (
    <>
      <UserAvatar src={user?.picture} alt="" size={AVATAR_SIZE} />
      <Typography
        noWrap
        sx={{
          flex: 1,
          minWidth: 0,
          fontFamily: lora.style.fontFamily,
          fontSize: 16,
          fontWeight: 600,
          color: user ? '#fff' : 'rgba(255, 255, 255, 0.5)',
        }}
      >
        {name}
      </Typography>
      <FavoriteRoundedIcon
        aria-hidden
        sx={{ fontSize: 20, color: '#e74c6f', flexShrink: 0 }}
      />
    </>
  );

  if (!user) return <Box sx={ROW}>{content}</Box>;

  return (
    <Box
      component={Link}
      href={`/users/${id}`}
      onClick={onSelect}
      sx={{
        ...ROW,
        transition: 'background-color 0.15s',
        '&:hover': { background: 'rgba(255, 255, 255, 0.05)' },
        '&:focus-visible': { outline: '2px solid #9333ea', outlineOffset: -2 },
      }}
    >
      {content}
    </Box>
  );
}

function LikerSkeleton() {
  const bg = { bgcolor: 'rgba(255, 255, 255, 0.06)' };
  return (
    <Box sx={ROW}>
      <Skeleton
        variant="circular"
        width={AVATAR_SIZE}
        height={AVATAR_SIZE}
        sx={bg}
      />
      <Skeleton variant="text" width={140} height={24} sx={bg} />
    </Box>
  );
}
