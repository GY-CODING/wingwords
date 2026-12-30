'use client';

import { Box, SxProps, Theme } from '@mui/material';
import Link from 'next/link';
import React from 'react';
import { pressSx, WW } from './tokens';

type Variant = 'primary' | 'outline' | 'soft' | 'ghost';

interface WwButtonProps {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: Variant;
  size?: 'md' | 'sm';
  disabled?: boolean;
  type?: 'button' | 'submit';
  startIcon?: React.ReactNode;
  ariaLabel?: string;
  ariaPressed?: boolean;
  sx?: SxProps<Theme>;
}

const look: Record<Variant, object> = {
  primary: {
    background: WW.purple,
    color: '#fff',
    border: 0,
    boxShadow: '0 4px 20px rgba(147,51,234,.35)',
    '&:hover': { background: WW.purpleHover },
  },
  outline: {
    background: 'transparent',
    color: WW.ink,
    border: '1.5px solid rgba(168,85,247,.35)',
    '&:hover': { borderColor: WW.lilac },
  },
  soft: {
    background: WW.raised,
    color: WW.ink,
    border: 0,
    '&:hover': { background: WW.raised },
  },
  ghost: {
    background: 'transparent',
    color: WW.soft,
    border: 0,
    '&:hover': { color: WW.ink, background: WW.raised },
  },
};

export const WwButton: React.FC<WwButtonProps> = ({
  children,
  href,
  onClick,
  variant = 'primary',
  size = 'md',
  disabled,
  type = 'button',
  startIcon,
  ariaLabel,
  ariaPressed,
  sx,
}) => {
  const base = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
    minHeight: size === 'md' ? 48 : 40,
    px: size === 'md' ? '22px' : '14px',
    borderRadius: '14px',
    fontFamily: WW.serif,
    fontWeight: 500,
    fontSize: size === 'md' ? 17 : 15,
    textDecoration: 'none',
    cursor: disabled ? 'default' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    whiteSpace: 'nowrap',
    ...pressSx,
    ...look[variant],
  };
  const merged = [base, ...(Array.isArray(sx) ? sx : [sx])] as SxProps<Theme>;
  if (href && !disabled) {
    return (
      <Box component={Link} href={href} aria-label={ariaLabel} sx={merged}>
        {startIcon}
        {children}
      </Box>
    );
  }
  return (
    <Box
      component="button"
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-pressed={ariaPressed}
      sx={merged}
    >
      {startIcon}
      {children}
    </Box>
  );
};
