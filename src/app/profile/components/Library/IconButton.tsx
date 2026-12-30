import { pressSx, WW } from '@/app/components/ww/tokens';
import { Box } from '@mui/material';
import React from 'react';
import { LibraryIcon, LibraryIconName } from './icons';

interface IconButtonProps {
  icon: LibraryIconName;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  expanded?: boolean;
  badge?: number;
}

export const IconButton: React.FC<IconButtonProps> = ({
  icon,
  label,
  onClick,
  disabled,
  expanded,
  badge = 0,
}) => (
  <Box
    component="button"
    type="button"
    aria-label={label}
    aria-expanded={expanded}
    disabled={disabled}
    onClick={onClick}
    sx={{
      position: 'relative',
      width: 48,
      height: 48,
      flexShrink: 0,
      display: 'grid',
      placeItems: 'center',
      border: 0,
      borderRadius: '14px',
      background: expanded ? WW.purple : 'rgba(147,51,234,.16)',
      boxShadow: expanded ? '0 0 22px rgba(147,51,234,.45)' : 'none',
      color: expanded ? '#fff' : WW.lavender,
      cursor: disabled ? 'default' : 'pointer',
      opacity: disabled ? 0.4 : 1,
      ...pressSx,
    }}
  >
    <LibraryIcon name={icon} />
    {badge > 0 && (
      <Box
        component="span"
        sx={{
          position: 'absolute',
          top: -4,
          right: -4,
          minWidth: 20,
          height: 20,
          borderRadius: '10px',
          background: WW.purple,
          color: '#fff',
          font: `600 12px/20px ${WW.serif}`,
        }}
      >
        {badge}
      </Box>
    )}
  </Box>
);
