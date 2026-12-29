'use client';

import { WwButton } from '@/app/components/ww/WwButton';
import { WwPills } from '@/app/components/ww/WwPills';
import { WwSelect } from '@/app/components/ww/WwSelect';
import { WW } from '@/app/components/ww/tokens';
import { useTranslation } from '@/lib/i18n/I18nProvider';
import { Box } from '@mui/material';
import React from 'react';
import type {
  BooksFiltersState,
  BooksFilterOptions,
  BooksSeriesFilter,
  BooksSortBy,
} from '../../hooks/useBooksFilters';

interface BooksFiltersProps {
  filters: BooksFiltersState;
  filterOptions: BooksFilterOptions;
  activeFiltersCount: number;
  resultsCount: number;
  onAuthorChange: (author: string) => void;
  onSeriesChange: (series: BooksSeriesFilter) => void;
  onSortByChange: (sort: BooksSortBy) => void;
  onReset: () => void;
}

const SORTS: { key: string; value: BooksSortBy }[] = [
  { key: 'library.filters.sort.relevance', value: 'relevance' },
  { key: 'library.filters.sort.ratingDesc', value: 'rating_desc' },
  { key: 'library.filters.sort.titleAsc', value: 'title_asc' },
  { key: 'library.filters.sort.titleDesc', value: 'title_desc' },
];

const TYPES: { key: string; value: BooksSeriesFilter }[] = [
  { key: 'library.filters.series.all', value: 'all' },
  { key: 'library.filters.series.seriesOnly', value: 'series_only' },
  { key: 'library.filters.series.standalone', value: 'standalone' },
];

export const BooksFilters: React.FC<BooksFiltersProps> = ({
  filters,
  filterOptions,
  activeFiltersCount,
  resultsCount,
  onAuthorChange,
  onSeriesChange,
  onSortByChange,
  onReset,
}) => {
  const { t } = useTranslation();
  return (
    <Box
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 1.5,
        mb: { xs: 2, md: 3 },
      }}
    >
      <Box
        component="p"
        role="status"
        sx={{
          m: 0,
          mr: 'auto',
          fontFamily: WW.serif,
          fontSize: 17,
          color: WW.mute,
        }}
      >
        <Box component="strong" sx={{ color: WW.ink }}>
          {resultsCount}
        </Box>{' '}
        {resultsCount !== 1
          ? t('library.filters.results.plural')
          : t('library.filters.results.singular')}
      </Box>
      {activeFiltersCount > 0 && (
        <WwButton variant="ghost" size="sm" onClick={onReset}>
          {t('library.empty.noFiltersMatch.action')}
        </WwButton>
      )}
      <WwPills
        label={t('library.filters.section.type')}
        value={filters.series}
        onChange={onSeriesChange}
        options={TYPES.map((o) => ({ id: o.value, label: t(o.key) }))}
      />
      {filterOptions.authorOptions.length > 0 && (
        <Box sx={{ width: { xs: '100%', sm: 200 } }}>
          <WwSelect
            label={t('library.filters.section.author')}
            placeholder={t('library.filters.section.author')}
            value={filters.author}
            options={filterOptions.authorOptions.map((a) => ({
              value: a,
              label: a,
            }))}
            onChange={onAuthorChange}
          />
        </Box>
      )}
      <Box sx={{ width: { xs: '100%', sm: 170 } }}>
        <WwSelect
          label={t('profile.filter.sort')}
          value={filters.sortBy}
          options={SORTS.map((o) => ({ value: o.value, label: t(o.key) }))}
          onChange={(v) => onSortByChange(v as BooksSortBy)}
        />
      </Box>
    </Box>
  );
};
