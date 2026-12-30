import { pressSx, WW } from '@/app/components/ww/tokens';
import { useTranslation } from '@/hooks/useTranslation';
import { Box } from '@mui/material';
import React from 'react';
import { LibraryIcon, LibraryIconName } from '../Library/icons';

export interface StatusOption {
  id: string;
  label: string;
  count: number;
  color: string;
  icon: LibraryIconName;
}

interface StatusFilterProps {
  options: StatusOption[];
  value: string | null;
  onChange: (id: string | null) => void;
}

/** How many books you have of each kind; pressing one lights it on the shelf. */
export const StatusFilter: React.FC<StatusFilterProps> = ({
  options,
  value,
  onChange,
}) => {
  const { t, locale } = useTranslation();
  return (
    <Box
      role="group"
      aria-label={t('profile.hero.filter')}
      sx={{
        display: 'grid',
        gridTemplateColumns: `repeat(${options.length}, minmax(0,1fr))`,
        maxWidth: options.length * 112,
        gap: 1,
      }}
    >
      {options.map((o) => {
        const on = o.id === value;
        return (
          <Box
            key={o.id}
            component="button"
            type="button"
            aria-pressed={on}
            onClick={() => onChange(on ? null : o.id)}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '3px',
              minWidth: 0,
              p: '12px 4px',
              border: 0,
              borderRadius: '16px',
              background: on ? `${o.color}2B` : `${o.color}1C`,
              boxShadow: on
                ? `inset 0 0 0 1.5px ${o.color}, 0 0 22px ${o.color}40`
                : `inset 0 0 0 1px ${o.color}2E`,
              color: o.color,
              fontFamily: WW.serif,
              cursor: 'pointer',
              ...pressSx,
            }}
          >
            <LibraryIcon name={o.icon} />
            <Box
              component="span"
              sx={{
                fontSize: 21,
                fontWeight: 600,
                lineHeight: 1.2,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {o.count.toLocaleString(locale)}
            </Box>
            <Box
              component="span"
              sx={{ fontSize: 13, lineHeight: 1.2, color: WW.soft }}
            >
              {o.label}
            </Box>
          </Box>
        );
      })}
    </Box>
  );
};
