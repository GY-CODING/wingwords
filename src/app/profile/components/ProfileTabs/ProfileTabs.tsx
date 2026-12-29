'use client';

import { pageSx, pressSx, WW } from '@/app/components/ww/tokens';
import { useTranslation } from '@/hooks/useTranslation';
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import BarChartIcon from '@mui/icons-material/BarChart';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import TimelineIcon from '@mui/icons-material/Timeline';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import { Box } from '@mui/material';
import React, { useEffect, useRef } from 'react';
import { PROFILE_TABS } from '../../utils/profileTabs';

// Each section keeps the colour it has in the apps.
const TABS = [
  {
    id: PROFILE_TABS.LIBRARY,
    label: 'profile.nav.library',
    color: '#C084FC',
    Icon: AutoStoriesIcon,
  },
  {
    id: PROFILE_TABS.LISTS,
    label: 'profile.nav.lists',
    color: '#E879F9',
    Icon: FormatListBulletedIcon,
  },
  {
    id: PROFILE_TABS.HALL_OF_FAME,
    label: 'profile.nav.hallOfFame',
    color: '#F59E0B',
    Icon: WorkspacePremiumIcon,
  },
  {
    id: PROFILE_TABS.STATS,
    label: 'profile.nav.stats',
    color: '#60A5FA',
    Icon: BarChartIcon,
  },
  {
    id: PROFILE_TABS.ACTIVITY,
    label: 'profile.nav.activity',
    color: '#34D399',
    Icon: TimelineIcon,
  },
];

export const PROFILE_PANEL_ID = 'profile-panel';
export const profileTabId = (tab: number) => `profile-tab-${tab}`;

interface ProfileTabsProps {
  active: number;
  showLists: boolean;
  onChange: (tab: number) => void;
}

/** The sections of the profile, one at a time; each tab in its own colour. */
export const ProfileTabs: React.FC<ProfileTabsProps> = ({
  active,
  showLists,
  onChange,
}) => {
  const { t } = useTranslation();
  const tabs = TABS.filter((tab) => showLists || tab.id !== PROFILE_TABS.LISTS);

  // On a phone the open tab can be off to the side, in a shared link for one.
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const tab = document.getElementById(profileTabId(active));
    if (!list.current || !tab) return;
    list.current.scrollLeft =
      tab.offsetLeft - (list.current.clientWidth - tab.offsetWidth) / 2;
  }, [active]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const at = tabs.findIndex((tab) => tab.id === active);
    const to = {
      ArrowRight: (at + 1) % tabs.length,
      ArrowLeft: (at - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    onChange(tabs[to].id);
    document.getElementById(profileTabId(tabs[to].id))?.focus();
  };

  return (
    <Box
      sx={{
        position: 'sticky',
        top: { xs: 60, md: 72 },
        zIndex: 20,
        background: 'rgba(12,10,17,.97)',
        boxShadow: `0 1px 0 ${WW.raised}`,
      }}
    >
      <Box
        ref={list}
        role="tablist"
        aria-label={t('profile.sections')}
        onKeyDown={onKeyDown}
        sx={{
          ...pageSx,
          position: 'relative',
          display: 'flex',
          gap: 1,
          py: 1.25,
          overflowX: 'auto',
          scrollbarWidth: 'none',
        }}
      >
        {tabs.map(({ id, label, color, Icon }) => {
          const on = id === active;
          return (
            <Box
              key={id}
              component="button"
              type="button"
              role="tab"
              id={profileTabId(id)}
              aria-selected={on}
              aria-controls={PROFILE_PANEL_ID}
              tabIndex={on ? 0 : -1}
              onClick={() => onChange(id)}
              sx={{
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                px: 1.75,
                minHeight: 40,
                borderRadius: '14px',
                fontFamily: WW.serif,
                fontSize: 15,
                fontWeight: on ? 600 : 400,
                color: on
                  ? color
                  : `color-mix(in srgb, ${color} 45%, ${WW.soft})`,
                background: on ? `${color}26` : 'transparent',
                border: 0,
                cursor: 'pointer',
                '& svg': { fontSize: 19, color },
                ...pressSx,
                '&:hover': { color, background: `${color}1A` },
              }}
            >
              <Icon aria-hidden="true" />
              {t(label)}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};
