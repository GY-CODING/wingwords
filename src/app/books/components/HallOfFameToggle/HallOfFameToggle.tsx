'use client';

import React from 'react';
import { Box, ButtonBase, CircularProgress, Typography } from '@mui/material';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import WorkspacePremiumOutlinedIcon from '@mui/icons-material/WorkspacePremiumOutlined';
import { useTranslation } from '@/lib/i18n/I18nProvider';
import { lora } from '@/utils/fonts/fonts';

interface HallOfFameToggleProps {
  isInHallOfFame: boolean;
  /** Hall of Fame already holds the maximum number of books. */
  isFull: boolean;
  isLoading: boolean;
  onAdd: () => void;
  onRemove: () => void;
}

const GOLD = '#fbbf24';

/**
 * Add: gold call to action. Added: muted "in your Hall of Fame" state with an
 * explicit remove action. Full: disabled with the reason in a tooltip.
 */
export function HallOfFameToggle({
  isInHallOfFame,
  isFull,
  isLoading,
  onAdd,
  onRemove,
}: Readonly<HallOfFameToggleProps>) {
  const { t } = useTranslation();
  const isBlocked = !isInHallOfFame && isFull;

  let label = t('book.detail.hallOfFame.add');
  if (isInHallOfFame) label = t('book.detail.hallOfFame.in');
  else if (isBlocked) label = t('book.detail.hallOfFame.full');

  let icon = <WorkspacePremiumOutlinedIcon sx={{ fontSize: 18 }} />;
  if (isLoading) {
    icon = <CircularProgress size={16} sx={{ color: 'inherit' }} />;
  } else if (isInHallOfFame) {
    icon = <CheckCircleRoundedIcon sx={{ fontSize: 18 }} />;
  }

  return (
    <Box
      component="span"
      sx={{ display: 'block', width: '100%', maxWidth: 260, minWidth: 220 }}
    >
      <ButtonBase
        onClick={isInHallOfFame ? onRemove : onAdd}
        disabled={isLoading || isBlocked}
        aria-pressed={isInHallOfFame}
        aria-label={
          isInHallOfFame ? t('book.detail.hallOfFame.remove.aria') : label
        }
        sx={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          py: 1.1,
          px: 2,
          borderRadius: '14px',
          fontFamily: lora.style.fontFamily,
          transition: 'background-color 0.2s, border-color 0.2s, color 0.2s',
          ...(isInHallOfFame
            ? {
                color: 'rgba(251,191,36,0.7)',
                background: 'rgba(192,132,252,0.05)',
                border: '1px dashed rgba(251,191,36,0.3)',
                '&:hover': {
                  borderColor: 'rgba(248,113,113,0.6)',
                  '& .hof-remove': { color: '#f87171' },
                },
              }
            : {
                color: GOLD,
                background: 'rgba(251,191,36,0.12)',
                border: '1px solid rgba(251,191,36,0.5)',
                '&:hover': { background: 'rgba(251,191,36,0.2)' },
              }),
          '&.Mui-disabled': {
            opacity: isLoading ? 0.7 : 0.45,
            cursor: isBlocked ? 'not-allowed' : 'progress',
            pointerEvents: 'auto',
          },
          '&:focus-visible': {
            outline: `2px solid ${GOLD}`,
            outlineOffset: 2,
          },
        }}
      >
        {icon}
        <Typography
          component="span"
          sx={{
            fontFamily: 'inherit',
            fontSize: '0.8rem',
            fontWeight: 600,
            flex: 1,
            textAlign: 'left',
          }}
        >
          {label}
        </Typography>
        {isInHallOfFame && (
          <Typography
            component="span"
            className="hof-remove"
            sx={{
              fontFamily: 'inherit',
              fontSize: '0.75rem',
              color: 'rgba(255,255,255,0.5)',
              textDecoration: 'underline',
              textUnderlineOffset: 3,
              transition: 'color 0.2s',
            }}
          >
            {t('book.detail.hallOfFame.remove')}
          </Typography>
        )}
      </ButtonBase>
    </Box>
  );
}
