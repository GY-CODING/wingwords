'use client';

import { WwPills } from '@/app/components/ww/WwPills';
import { cardSx, WW, WW_STATUS } from '@/app/components/ww/tokens';
import { useTranslation } from '@/hooks/useTranslation';
import type { EBookStatus } from '@gycoding/nebula';
import { Box } from '@mui/material';
import React from 'react';
import type {
  ProfileFilterOptions,
  ProfileFilters,
  ProfileFiltersActions,
} from '../../utils/profileTypes';
import { WwSelect } from '@/app/components/ww/WwSelect';

interface FilterPanelProps {
  filters: ProfileFilters & ProfileFiltersActions;
  options: ProfileFilterOptions;
}

const labelSx = {
  fontFamily: WW.serif,
  fontSize: 15,
  color: WW.mute,
  mb: 1,
} as const;
const asOptions = (values: string[]) =>
  values.map((value) => ({ value, label: value }));

export const FilterPanel: React.FC<FilterPanelProps> = ({
  filters,
  options,
}) => {
  const { t } = useTranslation();
  return (
    <Box
      sx={{
        ...cardSx,
        mt: 1.5,
        p: { xs: 2.5, md: 3 },
        display: 'grid',
        gridTemplateColumns: { xs: 'minmax(0,1fr)', md: 'auto auto' },
        justifyContent: { md: 'space-between' },
        gap: 3,
      }}
    >
      <Box>
        <Box sx={labelSx}>{t('profile.filter.status')}</Box>
        <WwPills
          label={t('profile.filter.status')}
          value={(filters.status as string) ?? 'all'}
          onChange={(id) =>
            filters.handleStatusFilterChange(
              id === 'all' ? null : (id as EBookStatus)
            )
          }
          options={[
            { id: 'all', label: t('profile.filter.all') },
            ...options.statusOptions.map((o) => ({
              id: o.value as string,
              label: o.label,
              color: WW_STATUS[o.value],
            })),
          ]}
        />
      </Box>
      <Box>
        <Box sx={labelSx}>{t('profile.filter.rating')}</Box>
        <WwPills
          label={t('profile.filter.rating')}
          value={filters.rating || 0}
          onChange={filters.handleRatingFilterChange}
          options={[
            { id: 0, label: t('profile.filter.all') },
            ...[1, 2, 3, 4, 5].map((n) => ({
              id: n,
              label: n < 5 ? `${n}+ ★` : `${n} ★`,
            })),
          ]}
        />
      </Box>
      <Box
        sx={{
          gridColumn: '1 / -1',
          display: 'grid',
          gridTemplateColumns: { xs: 'minmax(0,1fr)', sm: '1fr 1fr' },
          gap: 2,
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Box sx={labelSx}>{t('profile.filter.author')}</Box>
          <WwSelect
            label={t('profile.filter.author')}
            placeholder={t('profile.filter.all')}
            value={filters.author}
            options={asOptions(options.authorOptions)}
            onChange={filters.handleAuthorFilterChange}
          />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Box sx={labelSx}>{t('profile.filter.series')}</Box>
          <WwSelect
            label={t('profile.filter.series')}
            placeholder={t('profile.filter.all')}
            value={filters.series}
            options={asOptions(options.seriesOptions)}
            onChange={filters.handleSeriesFilterChange}
          />
        </Box>
      </Box>
    </Box>
  );
};
