'use client';

import React, { useState } from 'react';
import { Box, IconButton, TextField, Tooltip } from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import { lora } from '@/utils/fonts/fonts';
import { useTranslation } from '@/hooks/useTranslation';
import { UpdateBookListMetaPayload } from '@/domain/list.model';

interface ListMetaEditorProps {
  initialName: string;
  initialDescription?: string;
  onSave: (payload: UpdateBookListMetaPayload) => Promise<void>;
  onCancel: () => void;
}

export function ListMetaEditor({
  initialName,
  initialDescription = '',
  onSave,
  onCancel,
}: ListMetaEditorProps) {
  const { t } = useTranslation();
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) return;
    setIsSaving(true);
    try {
      await onSave({
        name: name.trim(),
        description: description.trim() || undefined,
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 1.5,
        maxWidth: 520,
      }}
    >
      <TextField
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder={t('lists.detail.name.placeholder')}
        size="small"
        fullWidth
        sx={{
          '& .MuiOutlinedInput-root': {
            fontFamily: lora.style.fontFamily,
            fontSize: 22,
            fontWeight: 700,
            color: '#fff',
            background: 'rgba(255,255,255,0.04)',
            borderRadius: '10px',
            '& fieldset': { borderColor: 'rgba(255,255,255,0.12)' },
            '&.Mui-focused fieldset': {
              borderColor: 'rgba(168,85,247,0.6)',
            },
          },
        }}
      />
      <TextField
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder={t('lists.detail.description.placeholder')}
        size="small"
        multiline
        rows={2}
        fullWidth
        sx={{
          '& .MuiOutlinedInput-root': {
            fontFamily: lora.style.fontFamily,
            fontSize: 13,
            color: 'rgba(255,255,255,0.6)',
            background: 'rgba(255,255,255,0.03)',
            borderRadius: '10px',
            '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' },
            '&.Mui-focused fieldset': {
              borderColor: 'rgba(168,85,247,0.5)',
            },
          },
        }}
      />
      <Box sx={{ display: 'flex', gap: 1 }}>
        <Tooltip title={t('lists.detail.save')}>
          <IconButton
            onClick={handleSave}
            disabled={isSaving || !name.trim()}
            size="small"
            sx={{
              background: 'rgba(168,85,247,0.15)',
              border: '1px solid rgba(168,85,247,0.4)',
              color: '#c084fc',
              '&:hover': { background: 'rgba(168,85,247,0.3)' },
              '&.Mui-disabled': { opacity: 0.4 },
            }}
          >
            <CheckIcon fontSize="small" />
          </IconButton>
        </Tooltip>
        <Tooltip title={t('lists.detail.cancel')}>
          <IconButton
            onClick={onCancel}
            size="small"
            sx={{
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.1)',
              color: 'rgba(255,255,255,0.4)',
              '&:hover': {
                background: 'rgba(255,255,255,0.08)',
                color: '#fff',
              },
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>
    </Box>
  );
}
