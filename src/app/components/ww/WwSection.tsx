import { Box, SxProps, Theme } from '@mui/material';
import React from 'react';
import { displaySx, WW } from './tokens';

interface WwSectionProps {
  id: string;
  title: string;
  lead?: React.ReactNode;
  action?: React.ReactNode;
  children: React.ReactNode;
  size?: 'lg' | 'md';
  /** `h1` when the section is what the page is about. */
  heading?: 'h1' | 'h2';
  sx?: SxProps<Theme>;
}

/** A page section: big Lora heading, optional lead and action on the right. */
export const WwSection: React.FC<WwSectionProps> = ({
  id,
  title,
  lead,
  action,
  children,
  size = 'lg',
  heading = 'h2',
  sx,
}) => (
  <Box
    component="section"
    id={id}
    aria-labelledby={`${id}-title`}
    sx={[{ minWidth: 0 }, ...(Array.isArray(sx) ? sx : [sx])]}
  >
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'flex-end',
        justifyContent: 'space-between',
        gap: 2,
        mb: size === 'lg' ? 4 : 3,
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Box
          component={heading}
          id={`${id}-title`}
          sx={{
            ...displaySx,
            fontSize: size === 'lg' ? { xs: 36, md: 48 } : { xs: 30, md: 40 },
          }}
        >
          {title}
        </Box>
        {lead && (
          <Box
            component="p"
            sx={{
              m: '14px 0 0',
              fontFamily: WW.serif,
              fontSize: 18,
              lineHeight: 1.5,
              color: WW.soft,
              maxWidth: 640,
            }}
          >
            {lead}
          </Box>
        )}
      </Box>
      {action}
    </Box>
    {children}
  </Box>
);
