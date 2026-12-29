'use client';

import { WW } from '@/app/components/ww/tokens';
import { useTranslation } from '@/hooks/useTranslation';
import { Box } from '@mui/material';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import React from 'react';
import type { ViewType } from '../../utils/profileTypes';
import { LibraryIcon } from './icons';

const VIEWS: ViewType[] = ['grid', 'list', 'timeline', 'calendar'];

interface ViewSwitchProps {
  view: ViewType;
  onViewChange: (view: ViewType) => void;
}

export const ViewSwitch: React.FC<ViewSwitchProps> = ({
  view,
  onViewChange,
}) => {
  const { t } = useTranslation();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const choose = (next: ViewType) => {
    const params = new URLSearchParams(searchParams);
    params.set('view', next);
    router.push(`${pathname}?${params}`, { scroll: false });
    onViewChange(next);
  };

  return (
    <Box
      role="radiogroup"
      aria-label={t('profile.view.label')}
      sx={{
        position: 'relative',
        display: 'grid',
        gridTemplateColumns: 'repeat(4, minmax(0,1fr))',
        p: '4px',
        borderRadius: '16px',
        background: WW.raised,
        width: { xs: '100%', md: 'auto' },
      }}
    >
      <Box
        aria-hidden="true"
        sx={{
          position: 'absolute',
          top: 4,
          bottom: 4,
          left: 4,
          width: 'calc((100% - 8px) / 4)',
          borderRadius: '12px',
          background: WW.ink,
          transform: `translateX(${VIEWS.indexOf(view) * 100}%)`,
          transition: `transform .28s ${WW.ease}`,
          '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
        }}
      />
      {VIEWS.map((v) => (
        <Box
          key={v}
          component="button"
          type="button"
          role="radio"
          aria-checked={v === view}
          aria-label={t(`profile.view.${v}`)}
          onClick={() => choose(v)}
          sx={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1,
            minHeight: 40,
            px: { xs: 0.5, md: 1.75 },
            border: 0,
            borderRadius: '12px',
            background: 'none',
            color: v === view ? WW.bg : WW.soft,
            fontFamily: WW.serif,
            fontSize: 15,
            fontWeight: 500,
            cursor: 'pointer',
            transition: 'color .2s',
            '&:focus-visible': { outline: `2px solid ${WW.lilac}` },
          }}
        >
          <LibraryIcon name={v as 'grid'} size={18} />
          <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
            {t(`profile.view.short.${v}`)}
          </Box>
        </Box>
      ))}
    </Box>
  );
};
