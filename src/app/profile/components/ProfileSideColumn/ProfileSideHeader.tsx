'use client';
import { UserImage } from '@/app/components/atoms/UserAvatar/UserImage';
import { useTranslation } from '@/hooks/useTranslation';
import { lora } from '@/utils/fonts/fonts';
import CheckIcon from '@mui/icons-material/Check';
import EditIcon from '@mui/icons-material/Edit';
import FileDownload from '@mui/icons-material/FileDownload';
import LaunchIcon from '@mui/icons-material/Launch';
import LogoutIcon from '@mui/icons-material/Logout';
import PeopleIcon from '@mui/icons-material/People';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import PersonRemoveIcon from '@mui/icons-material/PersonRemove';
import ShareIcon from '@mui/icons-material/Share';
import { Box, Chip, IconButton, Skeleton, Typography } from '@mui/material';
import React, { useState } from 'react';
import { BiographySection } from '../BiographySection/BiographySection';
import type { ProfileHeaderProps } from '../ProfileHeader/ProfileHeader';
import { ProfileSideCounts } from './ProfileSideCounts';
import { SideAction } from './SideAction';
import { DeleteAccountButton } from '../DeleteAccount/DeleteAccountButton';

/** The header of the side column: avatar beside the name, bio, counts, and the actions as a row of icons. */
export const ProfileSideHeader: React.FC<ProfileHeaderProps> = ({
  user,
  friendsCount,
  isLoadingFriends,
  onEditProfile,
  biography,
  isEditingBiography,
  isLoadingBiography,
  onBiographyChange,
  onBiographySave,
  onBiographyCancel,
  onImportGoodreads,
  canEdit = true,
  books = [],
  isLoadingBooks = false,
  isFriend,
  isAddingFriend = false,
  isRemovingFriend = false,
  onAddFriend,
  onRemoveFriend,
}) => {
  const { t } = useTranslation();
  const [isCopied, setIsCopied] = useState(false);

  const share = () => {
    const url = `https://wingwords.gycoding.com/users/${user.id}`;
    navigator.clipboard.writeText(url).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    });
  };

  const shareAction = (
    <SideAction
      label={
        isCopied ? t('profile.tooltip.copied') : t('profile.tooltip.share')
      }
      onClick={share}
      color={isCopied ? '#34d399' : undefined}
    >
      {isCopied ? (
        <CheckIcon fontSize="small" />
      ) : (
        <ShareIcon fontSize="small" />
      )}
    </SideAction>
  );

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
        p: 1.75,
        background: 'rgba(255, 255, 255, 0.03)',
        border: '1px solid rgba(255, 255, 255, 0.06)',
        borderRadius: '20px',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        <Box
          sx={{
            width: 60,
            height: 60,
            flexShrink: 0,
            borderRadius: '50%',
            overflow: 'hidden',
            border: '2px solid #9333ea',
            '& img': { width: '100%', height: '100%', objectFit: 'cover' },
          }}
        >
          <UserImage user={user} compact />
        </Box>
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 0.75,
          }}
        >
          <Typography
            noWrap
            sx={{
              color: '#fff',
              fontSize: 20,
              fontWeight: 700,
              fontFamily: lora.style.fontFamily,
            }}
          >
            {user.username}
          </Typography>
          {canEdit &&
            (isLoadingFriends ? (
              <Skeleton
                variant="rounded"
                width={90}
                height={22}
                sx={{
                  bgcolor: 'rgba(147, 51, 234, 0.15)',
                  borderRadius: '20px',
                }}
              />
            ) : (
              <Chip
                component="a"
                href="/users/community?tab=1"
                clickable
                icon={<PeopleIcon />}
                label={t('profile.header.friends', { count: friendsCount })}
                size="small"
                sx={{
                  alignSelf: 'flex-start',
                  height: 22,
                  background: 'rgba(147, 51, 234, 0.12)',
                  color: '#c084fc',
                  border: '1px solid rgba(147, 51, 234, 0.4)',
                  fontFamily: lora.style.fontFamily,
                  fontSize: 11,
                  fontWeight: 500,
                  '& .MuiChip-icon': { color: '#c084fc', fontSize: 13 },
                }}
              />
            ))}
        </Box>
        {canEdit && (
          <IconButton
            aria-label={t('profile.tooltip.logOut')}
            component="a"
            href="/auth/logout"
            size="small"
            sx={{
              color: '#ef4444',
              background: 'rgba(239, 68, 68, 0.12)',
              '&:hover': { background: 'rgba(239, 68, 68, 0.2)' },
            }}
          >
            <LogoutIcon sx={{ fontSize: 16 }} />
          </IconButton>
        )}
      </Box>

      <BiographySection
        biography={biography}
        isEditing={isEditingBiography && canEdit}
        isLoading={isLoadingBiography}
        onChange={onBiographyChange}
        onSave={onBiographySave}
        onCancel={onBiographyCancel}
        onEdit={onEditProfile}
        canEdit={canEdit}
        compact
      />

      <ProfileSideCounts books={books} isLoading={isLoadingBooks} />

      {canEdit ? (
        <Box sx={{ display: 'flex', gap: 1 }}>
          {shareAction}
          <SideAction
            label={t('profile.tooltip.editAccount')}
            href="https://accounts.gycoding.com"
          >
            <LaunchIcon fontSize="small" />
          </SideAction>
          <SideAction
            label={t('profile.tooltip.editProfile')}
            onClick={onEditProfile}
          >
            <EditIcon fontSize="small" />
          </SideAction>
          <SideAction
            label={t('profile.tooltip.import')}
            onClick={onImportGoodreads}
          >
            <FileDownload fontSize="small" />
          </SideAction>
        </Box>
      ) : (
        onAddFriend && (
          <Box sx={{ display: 'flex', gap: 1 }}>
            {shareAction}
            <SideAction
              label={
                isFriend
                  ? t('profile.tooltip.removeFriend')
                  : t('profile.tooltip.addFriend')
              }
              onClick={isFriend ? onRemoveFriend : onAddFriend}
              disabled={isAddingFriend || isRemovingFriend}
              color={isFriend ? '#ef4444' : '#34d399'}
            >
              {isFriend ? (
                <PersonRemoveIcon fontSize="small" />
              ) : (
                <PersonAddIcon fontSize="small" />
              )}
            </SideAction>
          </Box>
        )
      )}
      {canEdit && isEditingBiography && <DeleteAccountButton />}
    </Box>
  );
};
