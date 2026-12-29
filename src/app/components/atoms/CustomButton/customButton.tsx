import { SxProps } from '@mui/material';
import Button from '@mui/material/Button';
import React from 'react';

interface CustomButtonProps {
  onClick?: () => void;
  children: React.ReactNode;
  variant?: 'contained' | 'outlined';
  endIcon?: React.ReactNode;
  sx?: SxProps;
  variantComponent?: 'button' | 'link';
  href?: string;
  target?: string;
  isLoading?: boolean;
  disabled?: boolean;
  startIcon?: React.ReactNode;
  type?: 'ACTION' | 'CANCEL';
}

const ACTION_TONE = {
  gradient: 'linear-gradient(135deg, #9333ea 0%, #7e22ce 100%)',
  border: '2px solid #9333ea',
  shadow: '0 4px 12px rgba(147, 51, 234, 0.25)',
  hoverShadow: '0 4px 12px rgba(147, 51, 234, 0.3)',
};

const DANGER_TONE = {
  gradient: 'linear-gradient(135deg,rgb(234, 51, 51) 0%,rgb(206, 34, 34) 100%)',
  border: '2px solid rgb(234, 51, 51)',
  shadow: '0 4px 12px rgba(234, 51, 51, 0.15)',
  hoverShadow: '0 4px 12px rgba(234, 51, 51, 0.3)',
};

export const CustomButton = ({
  onClick,
  children,
  variant = 'contained',
  endIcon,
  startIcon,
  sx,
  disabled,
  variantComponent = 'button',
  href,
  target,
  isLoading,
  type = 'ACTION',
}: Readonly<CustomButtonProps>) => {
  const tone = type === 'ACTION' ? ACTION_TONE : DANGER_TONE;
  return (
    <Button
      loading={isLoading}
      component={variantComponent === 'link' ? 'a' : 'button'}
      href={variantComponent === 'link' ? href : undefined}
      variant={variant}
      onClick={onClick}
      target={target}
      disabled={disabled}
      sx={{
        background: variant === 'contained' ? tone.gradient : 'transparent',
        border: variant === 'outlined' ? tone.border : 'none',
        color: '#ffffff',
        fontWeight: 600,
        px: 3,
        py: 1.5,
        borderRadius: '12px',
        boxShadow: variant === 'contained' ? tone.shadow : 'none',
        transition: 'all 0.3s ease',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: tone.hoverShadow,
          background: tone.gradient,
        },
        '&:active': {
          transform: 'translateY(0)',
        },
        ...sx,
      }}
      endIcon={endIcon}
      startIcon={startIcon}
    >
      {children}
    </Button>
  );
};
