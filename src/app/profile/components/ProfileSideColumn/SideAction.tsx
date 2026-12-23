import { ButtonBase } from '@mui/material';
import React from 'react';

interface SideActionProps {
  label: string;
  children: React.ReactNode;
  onClick?: () => void;
  href?: string;
  disabled?: boolean;
  color?: string;
}

/** One icon of the actions row: a glass tile, the name for screen readers. */
export const SideAction: React.FC<SideActionProps> = ({
  label,
  children,
  onClick,
  href,
  disabled,
  color = '#9333ea',
}) => (
  <ButtonBase
    aria-label={label}
    onClick={onClick}
    disabled={disabled}
    {...(href
      ? { component: 'a', href, target: '_blank', rel: 'noopener noreferrer' }
      : {})}
    sx={{
      flex: 1,
      height: 40,
      borderRadius: '12px',
      color,
      background: 'rgba(255, 255, 255, 0.03)',
      border: '1px solid rgba(255, 255, 255, 0.06)',
      transition: 'background-color 0.2s, border-color 0.2s',
      '&:hover': { background: `${color}1f`, borderColor: `${color}55` },
      '&.Mui-focusVisible': { boxShadow: `0 0 0 2px ${color}99` },
      '&.Mui-disabled': { opacity: 0.5 },
    }}
  >
    {children}
  </ButtonBase>
);
