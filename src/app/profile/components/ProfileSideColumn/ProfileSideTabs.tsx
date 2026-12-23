'use client';
import { useTranslation } from '@/hooks/useTranslation';
import { lora } from '@/utils/fonts/fonts';
import { Box, ButtonBase, Chip, Typography } from '@mui/material';
import { useRouter } from 'next/navigation';
import React from 'react';
import { profileTabHref } from '../../utils/profileTabs';
import { profileNavItems } from '../ProfileNavigation/profileNavItems';

interface ProfileSideTabsProps {
  activeTab: number;
  onTabChange: (tab: number) => void;
  booksCount: number;
  hallOfFameCount: number;
  basePath: string;
  showListsTab: boolean;
}

/**
 * The tabs as a vertical list, as in the iPad side column, with the look of
 * the top tabs: the active one is filled with its gradient and the rest are
 * glass with a border and text tinted with their colour.
 */
export const ProfileSideTabs: React.FC<ProfileSideTabsProps> = ({
  activeTab,
  onTabChange,
  booksCount,
  hallOfFameCount,
  basePath,
  showListsTab,
}) => {
  const router = useRouter();
  const { t } = useTranslation();
  const items = profileNavItems({
    t,
    booksCount,
    hallOfFameCount,
    showListsTab,
  });

  const open = (tab: number) => {
    router.push(profileTabHref(basePath, tab));
    onTabChange(tab);
  };

  return (
    <Box
      role="tablist"
      aria-orientation="vertical"
      sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}
    >
      {items.map(({ id, label, Icon, color, gradient, badge }) => {
        const selected = activeTab === id;
        return (
          <ButtonBase
            key={id}
            role="tab"
            aria-selected={selected}
            onClick={() => open(id)}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              height: 46,
              px: 2,
              borderRadius: '14px',
              justifyContent: 'flex-start',
              background: selected ? gradient : 'rgba(255, 255, 255, 0.03)',
              border: selected
                ? '1px solid transparent'
                : `1px solid ${color}33`,
              boxShadow: selected
                ? `0 8px 22px -10px ${color}aa, inset 0 1px 0 rgba(255,255,255,0.18)`
                : 'none',
              transition:
                'background-color 0.25s, border-color 0.25s, box-shadow 0.25s, transform 0.15s',
              '&:hover': selected
                ? {}
                : { background: `${color}12`, borderColor: `${color}66` },
              '&:active': { transform: 'scale(0.98)' },
              '&.Mui-focusVisible': { boxShadow: `0 0 0 2px ${color}99` },
            }}
          >
            <Icon
              sx={{
                fontSize: 20,
                color: selected ? '#fff' : color,
                filter: selected
                  ? 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.15))'
                  : 'none',
              }}
            />
            <Typography
              sx={{
                flex: 1,
                textAlign: 'left',
                fontFamily: lora.style.fontFamily,
                fontSize: 15,
                fontWeight: selected ? 700 : 400,
                letterSpacing: '0.3px',
                color: selected ? '#fff' : color,
              }}
            >
              {label}
            </Typography>
            {badge !== undefined && badge > 0 && (
              <Chip
                label={badge}
                size="small"
                sx={{
                  height: 20,
                  minWidth: 28,
                  fontSize: 11,
                  fontWeight: 'bold',
                  fontFamily: lora.style.fontFamily,
                  background: selected
                    ? 'rgba(255, 255, 255, 0.22)'
                    : `${color}22`,
                  color: selected ? '#fff' : color,
                  border: 'none',
                  '& .MuiChip-label': { px: 1 },
                }}
              />
            )}
          </ButtonBase>
        );
      })}
    </Box>
  );
};
