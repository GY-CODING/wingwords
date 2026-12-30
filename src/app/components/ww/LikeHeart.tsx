import { Box } from '@mui/material';
import React from 'react';
import { pressSx, WW } from './tokens';

interface LikeHeartProps {
  count: number;
  liked: boolean;
  /** Plays the pop once, when the like has just been given. */
  popped: boolean;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  ariaPressed?: boolean;
}

/** A like: the heart fills with the purple of the app. */
export const LikeHeart: React.FC<LikeHeartProps> = ({
  count,
  liked,
  popped,
  label,
  onClick,
  disabled,
  ariaPressed,
}) => (
  <Box
    component="button"
    type="button"
    disabled={disabled}
    onClick={onClick}
    aria-pressed={ariaPressed}
    aria-label={label}
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 1,
      minWidth: 64,
      minHeight: 44,
      px: 1.75,
      flexShrink: 0,
      border: 0,
      borderRadius: '14px',
      background: liked ? WW.tint : 'rgba(192,132,252,0.09)',
      color: liked ? WW.lilac : WW.soft,
      fontFamily: WW.serif,
      fontSize: 16,
      fontVariantNumeric: 'tabular-nums',
      cursor: disabled ? 'default' : 'pointer',
      ...pressSx,
      '&:hover': disabled ? {} : { color: WW.lilac },
      ...(disabled && { '&:active': {} }),
    }}
  >
    <svg
      className={popped && liked ? 'ww-pop' : undefined}
      width="19"
      height="19"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"
        fill={liked ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
    {count}
  </Box>
);
