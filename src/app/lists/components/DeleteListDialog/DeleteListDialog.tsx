'use client';

import React from 'react';
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';
import { lora } from '@/utils/fonts/fonts';
import { useTranslation } from '@/hooks/useTranslation';

interface DeleteListDialogProps {
  open: boolean;
  listName: string;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteListDialog({
  open,
  listName,
  isDeleting,
  onCancel,
  onConfirm,
}: Readonly<DeleteListDialogProps>) {
  const { t } = useTranslation();

  return (
    <Dialog
      open={open}
      onClose={() => !isDeleting && onCancel()}
      slotProps={{
        paper: {
          sx: {
            background: 'rgba(20,12,35,0.98)',
            border: '1px solid rgba(239,68,68,0.2)',
            borderRadius: '16px',
            backdropFilter: 'blur(16px)',
          },
        },
      }}
    >
      <DialogTitle
        sx={{
          fontFamily: lora.style.fontFamily,
          color: '#fff',
          fontWeight: 700,
        }}
      >
        {t('lists.detail.delete-list')}
      </DialogTitle>
      <DialogContent>
        <DialogContentText
          sx={{
            fontFamily: lora.style.fontFamily,
            color: 'rgba(255,255,255,0.55)',
            fontSize: 14,
          }}
        >
          {t('lists.detail.delete-list.confirm', { name: listName })}
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button
          onClick={onCancel}
          disabled={isDeleting}
          sx={{
            fontFamily: lora.style.fontFamily,
            textTransform: 'none',
            color: 'rgba(255,255,255,0.5)',
            '&:hover': { color: '#fff' },
          }}
        >
          {t('lists.detail.cancel')}
        </Button>
        <Button
          onClick={onConfirm}
          disabled={isDeleting}
          sx={{
            fontFamily: lora.style.fontFamily,
            textTransform: 'none',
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
            ? t('lists.detail.deleting')
            : t('lists.detail.delete-list')}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
