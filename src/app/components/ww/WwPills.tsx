'use client';

import { Box } from '@mui/material';
import React from 'react';
import { pressSx, WW } from './tokens';

export interface WwPillOption<T extends string | number> {
  id: T;
  label: string;
  count?: number;
}

interface WwPillsProps<T extends string | number> {
  options: WwPillOption<T>[];
  value: T;
  onChange: (id: T) => void;
  label: string;
}

/** Filter chips: the chosen one glows in purple, the rest are outlined. */
export function WwPills<T extends string | number>({
  options,
  value,
  onChange,
  label,
}: WwPillsProps<T>) {
  return (
    <Box
      role="group"
      aria-label={label}
      sx={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}
    >
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Box
            key={o.id}
            component="button"
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.id)}
            sx={{
              minHeight: 40,
              px: '14px',
              borderRadius: '14px',
              border: `1px solid ${on ? WW.violet : WW.line}`,
              background: on ? 'rgba(147,51,234,.32)' : 'transparent',
              boxShadow: on ? '0 0 20px rgba(147,51,234,.3)' : 'none',
              color: on ? '#fff' : WW.soft,
              fontWeight: on ? 600 : 400,
              fontFamily: WW.serif,
              fontSize: 15,
              cursor: 'pointer',
              ...pressSx,
            }}
          >
            {o.label}
            {o.count !== undefined && (
              <Box component="span" sx={{ opacity: 0.7, ml: 0.75 }}>
                {o.count}
              </Box>
            )}
          </Box>
        );
      })}
    </Box>
  );
}
