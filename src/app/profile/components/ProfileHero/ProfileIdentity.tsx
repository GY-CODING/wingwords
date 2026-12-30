'use client';

import { WwAvatar } from '@/app/components/ww/WwAvatar';
import { WwBone } from '@/app/components/ww/WwBone';
import { WwButton } from '@/app/components/ww/WwButton';
import { RemoveFriendButton } from '@/app/components/ww/RemoveFriendButton';
import { displaySx, WW } from '@/app/components/ww/tokens';
import { useTranslation } from '@/hooks/useTranslation';
import { Box } from '@mui/material';
import React from 'react';
import { DeleteAccountButton } from '../DeleteAccount/DeleteAccountButton';
import type {
  ProfileEditProps,
  ProfileVisitorProps,
} from '../ProfileLayout/ProfileLayout';
import type { ProfileUser } from '../../utils/profileTypes';
import { IconButton } from '../Library/IconButton';
import { LibraryIcon } from '../Library/icons';
import { StatusBones } from './StatusBones';
import { StatusFilter, StatusOption } from './StatusFilter';

interface ProfileIdentityProps {
  user: ProfileUser;
  status: string | null;
  statusOptions: StatusOption[];
  /** The library is still loading: there is nothing to count yet. */
  isCounting: boolean;
  onStatusChange: (id: string | null) => void;
  editProps?: ProfileEditProps;
  visitorProps?: ProfileVisitorProps;
}

export const ProfileIdentity: React.FC<ProfileIdentityProps> = ({
  user,
  status,
  statusOptions,
  isCounting,
  onStatusChange,
  editProps,
  visitorProps,
}) => {
  const { t } = useTranslation();
  const bio = editProps ? editProps.biography : (user.biography ?? '');
  const editing = !!editProps?.isEditingBiography;

  return (
    <Box
      className="ww-in"
      sx={{ width: 'min(440px, 100%)', pointerEvents: 'auto' }}
    >
      <Box
        sx={{ display: 'flex', alignItems: 'center', gap: { xs: 2.25, sm: 3 } }}
      >
        <WwAvatar
          name={user.username}
          src={user.picture}
          size={104}
          ring
          sx={{
            width: { xs: 76, sm: 104 },
            height: { xs: 76, sm: 104 },
          }}
        />
        <Box sx={{ minWidth: 0 }}>
          <Box
            component="h1"
            id="who"
            sx={{
              ...displaySx,
              // A long name keeps to the side of the picture.
              fontSize:
                user.username.length > 11
                  ? { xs: 28, md: 36 }
                  : { xs: 38, md: 50 },
              lineHeight: 1.05,
              overflowWrap: 'anywhere',
            }}
          >
            {user.username}
          </Box>
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 0.75,
              mt: 1.5,
            }}
          >
            {editProps?.isLoadingFriends && <WwBone w={128} h={44} r={14} />}
            {editProps && !editProps.isLoadingFriends && (
              <WwButton
                href="/users/community?tab=1"
                size="sm"
                startIcon={<LibraryIcon name="friends" />}
                sx={{
                  minHeight: 44,
                  fontSize: 17,
                  fontWeight: 600,
                }}
              >
                {editProps.friendsCount === 1
                  ? t('profile.header.friendOne')
                  : t('profile.header.friends', {
                      count: editProps.friendsCount,
                    })}
              </WwButton>
            )}
            {editProps && !editing && (
              <>
                <IconButton
                  icon="edit"
                  label={t('profile.hero.edit')}
                  onClick={editProps.onEditProfile}
                />
                {editProps.onImportGoodreads && (
                  <IconButton
                    icon="import"
                    label={t('profile.hero.import')}
                    onClick={editProps.onImportGoodreads}
                  />
                )}
              </>
            )}
            {visitorProps &&
              (visitorProps.isFriend ? (
                <>
                  <Box
                    component="span"
                    sx={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 1,
                      fontFamily: WW.serif,
                      fontSize: 17,
                      color: WW.lavender,
                    }}
                  >
                    <LibraryIcon name="friends" />
                    {t('community.discover.friendBadge')}
                  </Box>
                  <RemoveFriendButton
                    name={user.username}
                    onRemove={visitorProps.onRemoveFriend}
                    disabled={visitorProps.isRemovingFriend}
                  />
                </>
              ) : (
                <WwButton
                  size="sm"
                  onClick={visitorProps.onAddFriend}
                  disabled={visitorProps.isAddingFriend}
                  startIcon={<LibraryIcon name="plus" />}
                  sx={{ minHeight: 44 }}
                >
                  {t('profile.hero.addFriend')}
                </WwButton>
              ))}
          </Box>
        </Box>
      </Box>

      {editing && editProps ? (
        <Box
          component="form"
          onSubmit={(e: React.FormEvent) => {
            e.preventDefault();
            editProps.onBiographySave();
          }}
          sx={{ mt: 3 }}
        >
          <Box
            component="textarea"
            value={bio}
            maxLength={280}
            rows={3}
            aria-label={t('profile.hero.bioLabel')}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              editProps.onBiographyChange(e.target.value)
            }
            sx={{
              width: '100%',
              boxSizing: 'border-box',
              p: 1.5,
              borderRadius: '14px',
              border: 0,
              background: WW.field,
              color: WW.ink,
              font: `17px/1.5 ${WW.serif}`,
              resize: 'vertical',
              '&:focus': { outline: `2px solid ${WW.lilac}` },
            }}
          />
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 1.25 }}>
            <WwButton
              type="submit"
              size="sm"
              disabled={editProps.isLoadingBiography}
            >
              {t('common.save')}
            </WwButton>
            <WwButton
              variant="ghost"
              size="sm"
              onClick={editProps.onBiographyCancel}
            >
              {t('common.cancel')}
            </WwButton>
            <Box sx={{ ml: 'auto', display: 'flex' }}>
              <DeleteAccountButton />
            </Box>
          </Box>
        </Box>
      ) : (
        bio && (
          <Box
            component="p"
            sx={{
              m: '24px 0 0',
              fontFamily: WW.serif,
              fontSize: 19,
              lineHeight: 1.5,
              color: WW.soft,
            }}
          >
            {bio}
          </Box>
        )
      )}

      {isCounting && <StatusBones />}
      {statusOptions.length > 0 && (
        <Box sx={{ mt: 3.5 }}>
          <StatusFilter
            value={status}
            onChange={onStatusChange}
            options={statusOptions}
          />
        </Box>
      )}
    </Box>
  );
};
