'use client';

import React from 'react';
import { ButtonBase, Typography } from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import PublicOutlinedIcon from '@mui/icons-material/PublicOutlined';
import { EListVisibility } from '@/domain/list.model';
import { useTranslation } from '@/hooks/useTranslation';
import { WW } from '@/app/components/ww/tokens';
import { lora } from '@/utils/fonts/fonts';

interface ListVisibilityBadgeProps {
  visibility: EListVisibility;
  /** When provided the badge becomes a button that switches visibility. */
  onToggle?: (next: EListVisibility) => void;
  disabled?: boolean;
  /** Icon only, for tight layouts such as the mobile list card. */
  compact?: boolean;
}

const VISIBILITY_UI = {
  [EListVisibility.PUBLIC]: {
    Icon: PublicOutlinedIcon,
    labelKey: 'lists.visibility.public',
    hintKey: 'lists.visibility.public.hint',
    color: WW.lavender,
    background: WW.tint,
  },
  [EListVisibility.PRIVATE]: {
    Icon: LockOutlinedIcon,
    labelKey: 'lists.visibility.private',
    hintKey: 'lists.visibility.private.hint',
    color: WW.soft,
    background: 'rgba(192,132,252,0.18)',
  },
} as const;

const toggled = (visibility: EListVisibility) =>
  visibility === EListVisibility.PUBLIC
    ? EListVisibility.PRIVATE
    : EListVisibility.PUBLIC;

export function ListVisibilityBadge({
  visibility,
  onToggle,
  disabled = false,
  compact = false,
}: Readonly<ListVisibilityBadgeProps>) {
  const { t } = useTranslation();
  const ui = VISIBILITY_UI[visibility];
  const isInteractive = !!onToggle;
  const label = t(ui.labelKey);

  const handleClick = (event: React.MouseEvent) => {
    // Cards are clickable links; toggling must not navigate.
    event.stopPropagation();
    onToggle?.(toggled(visibility));
  };

  return (
    <ButtonBase
      component={isInteractive ? 'button' : 'span'}
      disabled={!isInteractive || disabled}
      onClick={isInteractive ? handleClick : undefined}
      aria-label={
        isInteractive ? `${t('lists.visibility.toggle')}: ${label}` : label
      }
      aria-pressed={
        isInteractive ? visibility === EListVisibility.PUBLIC : undefined
      }
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.5,
        height: compact ? 20 : 32,
        px: compact ? 0.5 : 1.5,
        borderRadius: '12px',
        color: ui.color,
        background: ui.background,
        cursor: isInteractive ? 'pointer' : 'default',
        transition: 'filter .2s',
        '&.Mui-disabled': { color: ui.color, opacity: disabled ? 0.6 : 1 },
        '&:hover': isInteractive ? { filter: 'brightness(1.25)' } : {},
        '&:focus-visible': { outline: `2px solid ${ui.color}` },
      }}
    >
      <ui.Icon sx={{ fontSize: compact ? 12 : 17 }} />
      {!compact && (
        <Typography
          component="span"
          sx={{
            fontFamily: lora.style.fontFamily,
            fontSize: 14,
            lineHeight: 1,
          }}
        >
          {label}
        </Typography>
      )}
    </ButtonBase>
  );
}
