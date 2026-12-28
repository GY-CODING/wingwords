import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import BarChartIcon from '@mui/icons-material/BarChart';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import TimelineIcon from '@mui/icons-material/Timeline';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import type { SvgIconComponent } from '@mui/icons-material';
import { PROFILE_TABS } from '../../utils/profileTabs';

export interface ProfileNavItem {
  id: number;
  label: string;
  Icon: SvgIconComponent;
  color: string;
  gradient: string;
  badge?: number;
}

interface NavItemsInput {
  t: (key: string) => string;
  booksCount: number;
  hallOfFameCount: number;
  showListsTab: boolean;
}

/** The profile tabs, shared by the top bar and the side column. */
export function profileNavItems({
  t,
  booksCount,
  hallOfFameCount,
  showListsTab,
}: NavItemsInput): ProfileNavItem[] {
  const items: ProfileNavItem[] = [
    {
      id: PROFILE_TABS.LIBRARY,
      label: t('profile.nav.library'),
      Icon: AutoStoriesIcon,
      color: '#c084fc',
      gradient: 'linear-gradient(135deg, #a855f7 0%, #9333ea 100%)',
      badge: booksCount,
    },
    {
      id: PROFILE_TABS.LISTS,
      label: t('profile.nav.lists'),
      Icon: FormatListBulletedIcon,
      // Pink, as on iOS: each tab has its own color.
      color: '#e879f9',
      gradient: 'linear-gradient(135deg, #e879f9 0%, #c026d3 100%)',
    },
    {
      id: PROFILE_TABS.HALL_OF_FAME,
      label: t('profile.nav.hallOfFame'),
      Icon: WorkspacePremiumIcon,
      color: '#f59e0b',
      gradient: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
      badge: hallOfFameCount,
    },
    {
      id: PROFILE_TABS.STATS,
      label: t('profile.nav.stats'),
      Icon: BarChartIcon,
      color: '#60a5fa',
      gradient: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
    },
    {
      id: PROFILE_TABS.ACTIVITY,
      label: t('profile.nav.activity'),
      Icon: TimelineIcon,
      color: '#34d399',
      gradient: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
    },
  ];
  return showListsTab
    ? items
    : items.filter((item) => item.id !== PROFILE_TABS.LISTS);
}
