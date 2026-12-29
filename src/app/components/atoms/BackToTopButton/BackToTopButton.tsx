'use client';

import {
  BOTTOM_NAV_HEIGHT,
  BOTTOM_NAV_SAFE_AREA_PADDING,
} from '@/app/ClientLayout/components/MobileBottomNav/MobileBottomNav.constants';
import { useTranslation } from '@/hooks/useTranslation';
import ArrowUpwardRoundedIcon from '@mui/icons-material/ArrowUpwardRounded';
import { Box, IconButton } from '@mui/material';
import { AnimatePresence, motion } from 'framer-motion';
import React, { useEffect, useState } from 'react';

const MotionBox = motion(Box);

interface BackToTopButtonProps {
  /** Pixels scrolled before the button shows up. */
  threshold?: number;
}

/** Round purple button that appears once a long feed has been scrolled away from the top. */
export const BackToTopButton: React.FC<BackToTopButtonProps> = ({
  threshold = 600,
}) => {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => setVisible(window.scrollY > threshold);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [threshold]);

  const scrollUp = () => {
    const reduce = globalThis.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    globalThis.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  };

  return (
    <AnimatePresence>
      {visible && (
        <MotionBox
          key="back-to-top"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.8 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          sx={{
            position: 'fixed',
            right: 20,
            zIndex: 1050,
            // Above the bottom bar on phones, which only exists below md.
            bottom: {
              xs: `calc(${BOTTOM_NAV_HEIGHT + 16}px + ${BOTTOM_NAV_SAFE_AREA_PADDING})`,
              md: 24,
            },
          }}
        >
          <IconButton
            onClick={scrollUp}
            aria-label={t('common.backToTop')}
            sx={{
              width: 46,
              height: 46,
              color: '#fff',
              background: '#9333ea',
              border: '1px solid rgba(255, 255, 255, 0.18)',
              '&:hover': { background: '#a855f7' },
              '&:focus-visible': {
                outline: '2px solid #c084fc',
                outlineOffset: 2,
              },
            }}
          >
            <ArrowUpwardRoundedIcon sx={{ fontSize: 22 }} />
          </IconButton>
        </MotionBox>
      )}
    </AnimatePresence>
  );
};
