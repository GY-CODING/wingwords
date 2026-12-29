'use client';

import React, { useState } from 'react';
import { Box, TextField } from '@mui/material';
import { WwButton } from '@/app/components/ww/WwButton';
import { WW } from '@/app/components/ww/tokens';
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
}: Readonly<ListMetaEditorProps>) {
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
        maxWidth: 720,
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
            fontSize: { xs: 24, md: 32 },
            fontWeight: 700,
            color: '#fff',
            background: WW.field,
            borderRadius: '14px',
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
            fontSize: 17,
            color: WW.ink,
            background: WW.field,
            borderRadius: '14px',
            '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' },
            '&.Mui-focused fieldset': {
              borderColor: 'rgba(168,85,247,0.5)',
            },
          },
        }}
      />
      <Box sx={{ display: 'flex', gap: 1 }}>
        <WwButton
          size="sm"
          onClick={handleSave}
          disabled={isSaving || !name.trim()}
        >
          {t('lists.detail.save')}
        </WwButton>
        <WwButton variant="ghost" size="sm" onClick={onCancel}>
          {t('lists.detail.cancel')}
        </WwButton>
      </Box>
    </Box>
  );
}
