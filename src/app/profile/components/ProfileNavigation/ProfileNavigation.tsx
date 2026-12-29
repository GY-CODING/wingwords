'use client';
import { useTranslation } from '@/hooks/useTranslation';
import { lora } from '@/utils/fonts/fonts';
import { Box, Chip, Typography } from '@mui/material';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react';
import { HEADER_HEIGHT_VAR } from '@/utils/layout/bigScreen';
import { profileTabHref } from '../../utils/profileTabs';
import {
  PROFILE_BIG_ZOOM,
  PROFILE_TWO_COLUMNS,
} from '../../utils/profileLayout';
import { profileNavItems } from './profileNavItems';

const MotionBox = motion(Box);

/** Header height as drawn now (it grows on big screens). */
const headerOffset = (el: Element) =>
  Number.parseFloat(getComputedStyle(el).getPropertyValue('--ww-header')) || 80;

interface ProfileNavigationProps {
  activeTab: number;
  onTabChange: (tab: number) => void;
  booksCount?: number;
  hallOfFameCount?: number;
  children?: React.ReactNode;
  basePath?: string;
  showListsTab?: boolean;
}

export const ProfileNavigation: React.FC<ProfileNavigationProps> = ({
  activeTab,
  onTabChange,
  booksCount = 0,
  hallOfFameCount = 0,
  children,
  basePath = '/profile',
  showListsTab = true,
}) => {
  const router = useRouter();
  const { t } = useTranslation();
  // The filter bar only gets its glass once it is stuck under the header; at rest it is
  // see-through, so it never shows as a black block over the page's purple glow.
  const sentinel = useRef<HTMLDivElement>(null);
  const [stuck, setStuck] = useState(false);
  useEffect(() => {
    const el = sentinel.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      ([entry]) => setStuck(!entry.isIntersecting),
      { rootMargin: `-${headerOffset(el) + 1}px 0px 0px 0px` }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const handleTabClick = (tabId: number) => {
    router.push(profileTabHref(basePath, tabId));
    onTabChange(tabId);
  };

  const navigationItems = profileNavItems({
    t,
    booksCount,
    hallOfFameCount,
    showListsTab,
  });

  const glass = stuck ? 'rgba(10, 10, 10, 0.92)' : 'rgba(10, 10, 10, 0)';
  return (
    <>
      <Box ref={sentinel} aria-hidden sx={{ height: 0 }} />
      <Box
        sx={{
          width: '100%',
          mb: 2,
          mt: 2,
          // Two columns: the tabs are in the side column; only the filters stay,
          // fixed under the header while the books scroll beneath them.
          [PROFILE_TWO_COLUMNS]: {
            mt: 0,
            display: children ? 'block' : 'none',
            position: 'sticky',
            top: HEADER_HEIGHT_VAR,
            // Above the cards' status badges (z-index 20), below the site header.
            zIndex: 30,
            pt: 1,
            pb: 2,
            mb: 0,
            background: glass,
            backdropFilter: stuck ? 'blur(20px)' : 'none',
            WebkitBackdropFilter: stuck ? 'blur(20px)' : 'none',
            boxShadow: stuck ? '0 18px 24px -18px rgba(0, 0, 0, 0.6)' : 'none',
            transition: 'background-color 0.25s ease, box-shadow 0.25s ease',
            // A little wider than the column, so covers don't peek out at the sides.
            mx: { md: -1.5 },
            px: { md: 1.5 },
            borderRadius: '0 0 18px 18px',
          },
        }}
      >
        {/* Fila principal: navegación + filtros */}
        <Box
          sx={{
            ...PROFILE_BIG_ZOOM,
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            flexWrap: { xs: 'wrap', md: 'nowrap' },
          }}
        >
          {/* Navegación horizontal compacta */}
          <Box
            role="tablist"
            sx={{
              [PROFILE_TWO_COLUMNS]: { display: 'none' },
              display: 'flex',
              flexWrap: 'nowrap',
              gap: 1.5,
              overflowX: 'auto',
              overflowY: 'visible',
              flex: { xs: '1 1 100%', md: '0 1 auto' },
              px: { xs: 1, sm: 0 },
              py: 1,
              // Ocultar scrollbar pero mantener funcionalidad
              scrollbarWidth: 'none', // Firefox
              msOverflowStyle: 'none', // IE y Edge
              '&::-webkit-scrollbar': {
                display: 'none', // Chrome, Safari, Opera
              },
            }}
          >
            {navigationItems.map((item) => {
              const isActive = activeTab === item.id;

              return (
                <MotionBox
                  key={item.id}
                  role="tab"
                  tabIndex={0}
                  aria-selected={isActive}
                  onClick={() => handleTabClick(item.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleTabClick(item.id);
                    }
                  }}
                  whileTap={{ scale: 0.97 }}
                  sx={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                    px: 2.5,
                    py: 1.2,
                    borderRadius: '14px',
                    cursor: 'pointer',
                    // Como en la app: la activa rellena con su color; el resto,
                    // cristal con borde y texto teñidos de su color.
                    background: isActive
                      ? item.gradient
                      : 'rgba(255, 255, 255, 0.03)',
                    border: isActive
                      ? '1px solid transparent'
                      : `1px solid ${item.color}33`,
                    boxShadow: isActive
                      ? `0 8px 22px -10px ${item.color}aa, inset 0 1px 0 rgba(255,255,255,0.18)`
                      : 'none',
                    transition:
                      'background-color 0.25s, border-color 0.25s, box-shadow 0.25s',
                    whiteSpace: 'nowrap',
                    outline: 'none',
                    '&:hover': isActive
                      ? {}
                      : {
                          background: `${item.color}12`,
                          borderColor: `${item.color}66`,
                        },
                    '&:focus-visible': {
                      boxShadow: `0 0 0 2px ${item.color}99`,
                    },
                  }}
                >
                  {/* Icono */}
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: isActive ? '#fff' : item.color,
                      '& svg': {
                        filter: isActive
                          ? 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.15))'
                          : 'none',
                      },
                    }}
                  >
                    <item.Icon sx={{ fontSize: 20 }} />
                  </Box>

                  {/* Label */}
                  <Typography
                    sx={{
                      color: isActive ? '#fff' : item.color,
                      fontFamily: lora.style.fontFamily,
                      fontSize: 15,
                      fontWeight: isActive ? 700 : 400,
                      letterSpacing: '0.3px',
                    }}
                  >
                    {item.label}
                  </Typography>

                  {/* Badge inline */}
                  {item.badge !== undefined && item.badge > 0 && (
                    <Chip
                      label={item.badge}
                      size="small"
                      sx={{
                        height: 20,
                        minWidth: 28,
                        fontSize: 11,
                        fontWeight: 'bold',
                        fontFamily: lora.style.fontFamily,
                        background: isActive
                          ? 'rgba(255, 255, 255, 0.22)'
                          : `${item.color}22`,
                        color: isActive ? '#fff' : item.color,
                        border: 'none',
                        '& .MuiChip-label': {
                          px: 1,
                        },
                      }}
                    />
                  )}
                </MotionBox>
              );
            })}
          </Box>

          {/* Filtros compactos a la derecha */}
          {children && (
            <Box
              sx={{
                display: 'flex',
                gap: 1,
                alignItems: 'center',
                flex: { xs: '1 1 100%', md: '1 1 auto' },
                justifyContent: { xs: 'flex-start', md: 'flex-end' },
                px: { xs: 1, sm: 0 },
              }}
            >
              {children}
            </Box>
          )}
        </Box>
      </Box>
    </>
  );
};
