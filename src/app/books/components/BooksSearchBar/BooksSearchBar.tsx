'use client';

import { WW } from '@/app/components/ww/tokens';
import ClearIcon from '@mui/icons-material/Clear';
import { Box, IconButton } from '@mui/material';
import React from 'react';

interface BooksSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export const BooksSearchBar: React.FC<BooksSearchBarProps> = ({
  value,
  onChange,
  placeholder = 'Search by title, author or series…',
}) => (
  <Box
    role="search"
    sx={{
      display: 'flex',
      alignItems: 'center',
      gap: 1.5,
      width: '100%',
      maxWidth: 760,
      textAlign: 'left',
      minHeight: { xs: 56, sm: 64 },
      px: 2.5,
      boxSizing: 'border-box',
      borderRadius: '18px',
      background: WW.field,
      color: value ? WW.violet : WW.mute,
      '&:focus-within': {
        outline: `2px solid ${WW.lilac}`,
        outlineOffset: '2px',
      },
    }}
  >
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
    <Box
      component="input"
      type="search"
      autoComplete="off"
      value={value}
      placeholder={placeholder}
      aria-label={placeholder}
      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
        onChange(e.target.value)
      }
      sx={{
        flex: 1,
        minWidth: 0,
        border: 0,
        background: 'transparent',
        color: WW.ink,
        font: `18px ${WW.serif}`,
        outline: 'none',
        '&::placeholder': { color: WW.faint },
        '&::-webkit-search-cancel-button': { display: 'none' },
      }}
    />
    {value && (
      <IconButton
        onClick={() => onChange('')}
        size="small"
        aria-label="Clear"
        sx={{
          color: WW.mute,
          borderRadius: '10px',
          '&:hover': { color: WW.ink, background: WW.raised },
        }}
      >
        <ClearIcon fontSize="small" />
      </IconButton>
    )}
  </Box>
);
