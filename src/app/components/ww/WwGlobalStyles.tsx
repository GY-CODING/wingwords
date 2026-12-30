'use client';

import { GlobalStyles } from '@mui/material';
import React from 'react';
import { WW } from './tokens';

/** Keyframes shared by the pages (entrances, the like pop, growing bars). */
export const WwGlobalStyles: React.FC = () => (
  <GlobalStyles
    styles={{
      body: { background: WW.bg },
      '::selection': { background: 'rgba(147,51,234,.45)', color: '#fff' },
      '@keyframes wwIn': {
        from: { opacity: 0, transform: 'translateY(18px)' },
        to: { opacity: 1, transform: 'none' },
      },
      '@keyframes wwShine': {
        '60%, 100%': { transform: 'translateX(100%)' },
      },
      '@keyframes wwPop': {
        '0%': { transform: 'scale(1)' },
        '40%': { transform: 'scale(1.35)' },
        '100%': { transform: 'scale(1)' },
      },
      '@keyframes wwGrow': {
        from: { transform: 'scaleY(0)' },
        to: { transform: 'none' },
      },
      '.ww-in': { animation: `wwIn .9s ${WW.ease} both` },
      '.ww-pop': { animation: `wwPop .45s ${WW.ease}` },
      '.ww-bar': {
        transformOrigin: 'bottom',
        animation: `wwGrow 1s ${WW.ease} both`,
      },
      '@media (prefers-reduced-motion: reduce)': {
        '.ww-in, .ww-pop, .ww-bar': { animation: 'none' },
      },
    }}
  />
);
