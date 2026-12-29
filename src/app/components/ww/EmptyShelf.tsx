import { WwButton } from './WwButton';
import { displaySx, WW } from './tokens';
import { Box } from '@mui/material';
import React from 'react';

interface EmptyShelfProps {
  title: string;
  text?: string;
  action?: string;
  href?: string;
  onAction?: () => void;
}

/** An empty view: three blank books and what to do next. */
export const EmptyShelf: React.FC<EmptyShelfProps> = ({
  title,
  text,
  action,
  href,
  onAction,
}) => (
  <Box sx={{ textAlign: 'center', py: { xs: 6, md: 10 } }}>
    <Box
      aria-hidden="true"
      sx={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-end',
        gap: '6px',
        mb: 4,
      }}
    >
      {[
        [26, 104, 0],
        [34, 126, 0],
        [22, 112, -12],
      ].map(([width, height, lean]) => (
        <Box
          key={width}
          sx={{
            width,
            height,
            borderRadius: '4px',
            background: lean ? WW.purple : WW.lineStrong,
            transform: `rotate(${lean}deg)`,
            transformOrigin: 'bottom right',
            ml: lean ? 2 : 0,
          }}
        />
      ))}
    </Box>
    <Box
      component="h3"
      sx={{ ...displaySx, fontSize: { xs: 26, md: 34 }, lineHeight: 1.15 }}
    >
      {title}
    </Box>
    {text && (
      <Box
        component="p"
        sx={{
          m: '12px auto 0',
          maxWidth: 460,
          fontFamily: WW.serif,
          fontSize: 17,
          lineHeight: 1.5,
          color: WW.soft,
        }}
      >
        {text}
      </Box>
    )}
    {action && (
      <WwButton href={href} onClick={onAction} variant="outline" sx={{ mt: 3 }}>
        {action}
      </WwButton>
    )}
  </Box>
);
