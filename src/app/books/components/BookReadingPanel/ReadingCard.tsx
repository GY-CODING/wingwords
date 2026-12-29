'use client';

import { lora } from '@/utils/fonts/fonts';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import { Box, ButtonBase, Collapse, Typography } from '@mui/material';
import React, { useId, useState } from 'react';

// Glass of the app with a faint purple, the same as the iOS sheet cards.
export const READING_CARD_SX = {
  borderRadius: '16px',
  background: 'rgba(147,51,234,0.06)',
  border: '1px solid rgba(192,132,252,0.14)',
} as const;

interface ReadingCardProps {
  icon: React.ReactElement<{ sx?: object }>;
  title: string;
  tint?: string;
  /** Text on the right of the title (value, summary). */
  trailing?: React.ReactNode;
  /** Folded by default; the title row opens it. */
  collapsible?: boolean;
  children?: React.ReactNode;
}

export function ReadingCard({
  icon,
  title,
  tint = '#c084fc',
  trailing,
  collapsible = false,
  children,
}: Readonly<ReadingCardProps>) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  const header = (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.25,
        width: '100%',
        minHeight: 30,
      }}
    >
      <Box
        aria-hidden
        sx={{
          width: 30,
          height: 30,
          flex: 'none',
          borderRadius: '9px',
          display: 'grid',
          placeItems: 'center',
          background: `${tint}29`,
          color: tint,
        }}
      >
        {React.cloneElement(icon, { sx: { fontSize: 17 } })}
      </Box>
      <Typography
        sx={{
          flex: 1,
          textAlign: 'left',
          fontFamily: lora.style.fontFamily,
          fontSize: 14,
          fontWeight: 600,
          color: '#fff',
        }}
      >
        {title}
      </Typography>
      {trailing && (
        <Box
          sx={{
            fontFamily: lora.style.fontFamily,
            fontSize: 13,
            color: 'rgba(255,255,255,0.6)',
          }}
        >
          {trailing}
        </Box>
      )}
      {collapsible && (
        <ExpandMoreRoundedIcon
          aria-hidden
          sx={{
            fontSize: 20,
            color: 'rgba(255,255,255,0.5)',
            transition: 'transform 0.2s',
            transform: open ? 'rotate(180deg)' : 'none',
          }}
        />
      )}
    </Box>
  );

  if (!collapsible) {
    return (
      <Box sx={{ ...READING_CARD_SX, p: 1.75 }}>
        {header}
        {children && <Box sx={{ mt: 1.25 }}>{children}</Box>}
      </Box>
    );
  }

  return (
    <Box sx={READING_CARD_SX}>
      <ButtonBase
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={panelId}
        sx={{
          width: '100%',
          minHeight: 56,
          px: 1.75,
          borderRadius: '16px',
          '&:focus-visible': { outline: '2px solid #c084fc', outlineOffset: 2 },
        }}
      >
        {header}
      </ButtonBase>
      <Collapse in={open} id={panelId}>
        <Box sx={{ px: 1.75, pb: 1.75 }}>{children}</Box>
      </Collapse>
    </Box>
  );
}
