'use client';

import React from 'react';
import { Box, Button, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import { lora } from '@/utils/fonts/fonts';
import { useTranslation } from '@/hooks/useTranslation';

interface ListsEmptyStateProps {
  onCreate: () => void;
}

export function ListsEmptyState({ onCreate }: Readonly<ListsEmptyStateProps>) {
  const { t } = useTranslation();

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        py: 10,
        gap: 2,
      }}
    >
      <FormatListBulletedIcon
        sx={{ fontSize: 48, color: 'rgba(255,255,255,0.12)' }}
      />
      <Typography
        sx={{
          fontFamily: lora.style.fontFamily,
          color: 'rgba(255,255,255,0.35)',
          fontSize: 15,
          textAlign: 'center',
        }}
      >
        {t('lists.tab.empty')}
      </Typography>
      <Button
        startIcon={<AddIcon />}
        onClick={onCreate}
        sx={{
          fontFamily: lora.style.fontFamily,
          fontWeight: 600,
          textTransform: 'none',
          background: 'linear-gradient(135deg, #9333ea 0%, #7e22ce 100%)',
          color: '#fff',
          borderRadius: '10px',
          px: 3,
          py: 1,
          '&:hover': {
            background: 'linear-gradient(135deg, #a855f7 0%, #9333ea 100%)',
          },
        }}
      >
        {t('lists.tab.create')}
      </Button>
    </Box>
  );
}
