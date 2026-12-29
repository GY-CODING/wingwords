'use client';

import { WwAvatar } from '@/app/components/ww/WwAvatar';
import { WwButton } from '@/app/components/ww/WwButton';
import { WwPills } from '@/app/components/ww/WwPills';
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

export interface IdentityStat {
  label: string;
  value: number;
  color?: string;
}

interface ProfileIdentityProps {
  user: ProfileUser;
  stats: IdentityStat[];
  status: string;
  statusOptions: {
    id: string;
    label: string;
    count?: number;
    color?: string;
  }[];
  onStatusChange: (id: string) => void;
  editProps?: ProfileEditProps;
  visitorProps?: ProfileVisitorProps;
}

export const ProfileIdentity: React.FC<ProfileIdentityProps> = ({
  user,
  stats,
  status,
  statusOptions,
  onStatusChange,
  editProps,
  visitorProps,
}) => {
  const { t, locale } = useTranslation();
  const bio = editProps ? editProps.biography : (user.biography ?? '');
  const editing = !!editProps?.isEditingBiography;

  return (
    <Box
      className="ww-in"
      sx={{ width: 'min(440px, 100%)', pointerEvents: 'auto' }}
    >
      <WwAvatar name={user.username} src={user.picture} size={96} ring />
      <Box
        component="h1"
        id="who"
        sx={{
          ...displaySx,
          mt: 3,
          fontSize: { xs: 44, md: 56 },
          lineHeight: 1,
          overflowWrap: 'anywhere',
        }}
      >
        {user.username}
      </Box>

      {editing && editProps ? (
        <Box
          component="form"
          onSubmit={(e: React.FormEvent) => {
            e.preventDefault();
            editProps.onBiographySave();
          }}
          sx={{ mt: 2 }}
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
              m: '14px 0 0',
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

      <Box
        component="dl"
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0,1fr))',
          gap: '18px 24px',
          m: '30px 0 0',
        }}
      >
        {stats.map((s) => (
          <div key={s.label}>
            <Box
              component="dt"
              sx={{ fontFamily: WW.serif, fontSize: 15, color: WW.mute }}
            >
              {s.label}
            </Box>
            <Box
              component="dd"
              sx={{
                m: '2px 0 0',
                fontFamily: WW.serif,
                fontSize: 34,
                fontWeight: 600,
                color: s.color ?? WW.ink,
              }}
            >
              {s.value.toLocaleString(locale)}
            </Box>
          </div>
        ))}
      </Box>

      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.25, mt: 3.75 }}>
        {editProps && !editing && (
          <>
            <WwButton onClick={editProps.onEditProfile}>
              {t('profile.hero.edit')}
            </WwButton>
            {editProps.onImportGoodreads && (
              <WwButton variant="outline" onClick={editProps.onImportGoodreads}>
                {t('profile.hero.import')}
              </WwButton>
            )}
          </>
        )}
        {visitorProps &&
          (visitorProps.isFriend ? (
            <WwButton
              variant="outline"
              onClick={visitorProps.onRemoveFriend}
              disabled={visitorProps.isRemovingFriend}
            >
              {t('profile.hero.removeFriend')}
            </WwButton>
          ) : (
            <WwButton
              onClick={visitorProps.onAddFriend}
              disabled={visitorProps.isAddingFriend}
            >
              {t('profile.hero.addFriend')}
            </WwButton>
          ))}
      </Box>

      <Box sx={{ mt: 4 }}>
        <WwPills
          label={t('profile.hero.filter')}
          value={status}
          onChange={onStatusChange}
          options={statusOptions}
        />
      </Box>
    </Box>
  );
};
