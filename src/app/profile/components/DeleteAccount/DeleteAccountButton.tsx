'use client';

import { deleteAccount } from '@/app/actions/gy-accounts/account';
import { useTranslation } from '@/hooks/useTranslation';
import { lora } from '@/utils/fonts/fonts';
import { hardNavigate } from '@/utils/navigation/hardNavigate';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';
import React, { useState } from 'react';

const textSx = { fontFamily: lora.style.fontFamily, textTransform: 'none' };

/**
 * Only while editing the profile, at the foot of the card, as the apps keep it
 * at the end of Edit profile: always on show it was easy to hit by mistake.
 */
export function DeleteAccountButton() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [failed, setFailed] = useState(false);

  const confirm = async () => {
    setIsDeleting(true);
    setFailed(false);
    try {
      await deleteAccount();
      // The account is gone: closing the Auth0 session too, as the apps do.
      hardNavigate('/auth/logout');
    } catch {
      setFailed(true);
      setIsDeleting(false);
    }
  };

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        startIcon={<DeleteOutlineRoundedIcon sx={{ fontSize: 16 }} />}
        sx={{
          ...textSx,
          alignSelf: 'center',
          fontSize: 13,
          color: 'rgba(248, 113, 113, 0.75)',
          borderRadius: '10px',
          px: 1.5,
          '&:hover': {
            color: '#f87171',
            background: 'rgba(239, 68, 68, 0.08)',
          },
        }}
      >
        {t('profile.deleteAccount.button')}
      </Button>

      <Dialog
        open={open}
        onClose={() => !isDeleting && setOpen(false)}
        slotProps={{
          paper: {
            sx: {
              background: 'rgba(20,12,35,0.98)',
              border: '1px solid rgba(239,68,68,0.2)',
              borderRadius: '16px',
            },
          },
        }}
      >
        <DialogTitle sx={{ ...textSx, color: '#fff', fontWeight: 700 }}>
          {t('profile.deleteAccount.title')}
        </DialogTitle>
        <DialogContent>
          <DialogContentText
            sx={{ ...textSx, color: 'rgba(255,255,255,0.55)', fontSize: 14 }}
          >
            {t('profile.deleteAccount.message')}
          </DialogContentText>
          {failed && (
            <DialogContentText
              role="alert"
              sx={{ ...textSx, color: '#f87171', fontSize: 13, mt: 1.5 }}
            >
              {t('profile.deleteAccount.error')}
            </DialogContentText>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
          <Button
            onClick={() => setOpen(false)}
            disabled={isDeleting}
            sx={{
              ...textSx,
              color: 'rgba(255,255,255,0.5)',
              '&:hover': { color: '#fff' },
            }}
          >
            {t('profile.deleteAccount.cancel')}
          </Button>
          <Button
            onClick={confirm}
            disabled={isDeleting}
            sx={{
              ...textSx,
              fontWeight: 600,
              background: 'rgba(239,68,68,0.15)',
              color: '#ef4444',
              border: '1px solid rgba(239,68,68,0.35)',
              borderRadius: '9px',
              px: 2.5,
              '&:hover': {
                background: 'rgba(239,68,68,0.25)',
                borderColor: '#ef4444',
              },
              '&.Mui-disabled': { opacity: 0.5 },
            }}
          >
            {isDeleting
              ? t('profile.deleteAccount.deleting')
              : t('profile.deleteAccount.confirm')}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
