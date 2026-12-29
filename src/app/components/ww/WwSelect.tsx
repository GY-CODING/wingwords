import { WW } from './tokens';
import { MenuItem, Select } from '@mui/material';
import React from 'react';

const MENU = {
  slotProps: {
    paper: {
      sx: {
        mt: 0.75,
        maxHeight: 340,
        background: WW.raised,
        backgroundImage: 'none',
        borderRadius: '14px',
        boxShadow: '0 24px 48px rgba(0,0,0,.6)',
        '& .MuiMenuItem-root': {
          fontFamily: WW.serif,
          fontSize: 16,
          color: WW.soft,
          minHeight: 44,
          '&:hover, &.Mui-focusVisible': { background: WW.line, color: WW.ink },
          '&.Mui-selected, &.Mui-selected:hover': {
            background: WW.tint,
            color: WW.lavender,
          },
        },
      },
    },
  },
} as const;

interface WwSelectProps {
  label: string;
  /** Shown while nothing is chosen. */
  placeholder?: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}

export const WwSelect: React.FC<WwSelectProps> = ({
  label,
  placeholder,
  value,
  options,
  onChange,
}) => (
  <Select
    value={value}
    displayEmpty
    onChange={(e) => onChange(e.target.value)}
    inputProps={{ 'aria-label': label }}
    MenuProps={MENU}
    sx={{
      width: '100%',
      minWidth: 0,
      height: 48,
      borderRadius: '14px',
      background: WW.raised,
      color: value ? WW.ink : WW.soft,
      fontFamily: WW.serif,
      fontSize: 16,
      '& fieldset': { border: 0 },
      '&.Mui-focused': { outline: `2px solid ${WW.lilac}` },
      '& .MuiSelect-icon': { color: WW.mute },
    }}
  >
    {placeholder && <MenuItem value="">{placeholder}</MenuItem>}
    {options.map((o) => (
      <MenuItem key={o.value} value={o.value}>
        {o.label}
      </MenuItem>
    ))}
  </Select>
);
