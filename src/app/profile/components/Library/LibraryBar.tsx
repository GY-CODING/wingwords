'use client';

import { pressSx, WW } from '@/app/components/ww/tokens';
import { useTranslation } from '@/hooks/useTranslation';
import { Box } from '@mui/material';
import React, { useId, useState } from 'react';
import type {
  ProfileFilterOptions,
  ProfileFilters,
  ProfileFiltersActions,
  ViewType,
} from '../../utils/profileTypes';
import { FilterPanel } from './FilterPanel';
import { IconButton } from './IconButton';
import { LibraryIcon } from './icons';
import { ViewSwitch } from './ViewSwitch';
import { WwSelect } from '@/app/components/ww/WwSelect';

interface LibraryBarProps {
  filters: ProfileFilters & ProfileFiltersActions;
  options: ProfileFilterOptions;
  resultsCount: number;
  view: ViewType;
  onViewChange: (view: ViewType) => void;
}

/** Search, order, filters and views in one row; the filters unfold below it. */
export const LibraryBar: React.FC<LibraryBarProps> = ({
  filters,
  options,
  resultsCount,
  view,
  onViewChange,
}) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const panelId = useId();
  // The time axis has its own order.
  const sortable = view === 'grid' || view === 'list';

  const active = [
    filters.status && {
      id: 'status',
      label: options.statusOptions.find((o) => o.value === filters.status)
        ?.label,
      clear: () => filters.handleStatusFilterChange(null),
    },
    filters.author && {
      id: 'author',
      label: filters.author,
      clear: () => filters.handleAuthorFilterChange(''),
    },
    filters.series && {
      id: 'series',
      label: filters.series,
      clear: () => filters.handleSeriesFilterChange(''),
    },
    filters.rating > 0 && {
      id: 'rating',
      label: t('profile.filter.active.rating', { stars: filters.rating }),
      clear: () => filters.handleRatingFilterChange(0),
    },
  ].filter((f) => !!f);

  return (
    <Box sx={{ mb: { xs: 3, md: 4 } }}>
      <Box
        sx={{
          display: 'grid',
          gap: 1.25,
          alignItems: 'center',
          gridTemplateColumns: {
            xs: 'minmax(0,1fr) auto auto',
            md: 'minmax(200px,1fr) 200px auto auto auto',
          },
        }}
      >
        <Box
          component="label"
          sx={{
            gridColumn: { xs: '1 / -1', md: 'auto' },
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            height: 48,
            px: 2,
            borderRadius: '14px',
            background: WW.raised,
            color: WW.mute,
            '&:focus-within': { outline: `2px solid ${WW.lilac}` },
          }}
        >
          <LibraryIcon name="search" />
          <Box
            component="input"
            type="search"
            value={filters.search}
            placeholder={t('profile.filter.search')}
            aria-label={t('profile.filter.search')}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              filters.handleSearchChange(e.target.value)
            }
            sx={{
              flex: 1,
              minWidth: 0,
              border: 0,
              outline: 0,
              background: 'none',
              color: WW.ink,
              caretColor: WW.lilac,
              fontFamily: WW.serif,
              fontSize: 16,
              '&::placeholder': { color: WW.mute, opacity: 1 },
            }}
          />
        </Box>
        {sortable && (
          <>
            <WwSelect
              label={t('profile.filter.orderBy')}
              value={filters.orderBy || 'original'}
              onChange={(v) =>
                filters.handleOrderByChange(v === 'original' ? '' : v)
              }
              options={[
                {
                  value: 'original',
                  label: t('profile.filter.order.original'),
                },
                { value: 'rating', label: t('profile.filter.rating') },
                { value: 'title', label: t('profile.filter.order.title') },
                { value: 'author', label: t('profile.filter.author') },
                { value: 'series', label: t('profile.filter.series') },
              ]}
            />
            <IconButton
              icon={filters.orderDirection === 'asc' ? 'up' : 'down'}
              label={t(`profile.filter.order.${filters.orderDirection}`)}
              onClick={() =>
                filters.handleOrderDirectionChange(
                  filters.orderDirection === 'asc' ? 'desc' : 'asc'
                )
              }
            />
          </>
        )}
        <Box sx={{ gridColumn: 'auto' }} aria-controls={panelId}>
          <IconButton
            icon="filter"
            label={t('profile.filter.title')}
            expanded={open}
            badge={active.length}
            onClick={() => setOpen((v) => !v)}
          />
        </Box>
        <Box
          sx={{
            gridColumn: { xs: '1 / -1', md: sortable ? 'auto' : '4 / -1' },
          }}
        >
          <ViewSwitch view={view} onViewChange={onViewChange} />
        </Box>
      </Box>

      <Box
        id={panelId}
        sx={{
          display: 'grid',
          gridTemplateRows: open ? '1fr' : '0fr',
          transition: `grid-template-rows .28s ${WW.ease}`,
          '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
        }}
      >
        <Box
          sx={{
            overflow: 'hidden',
            visibility: open ? 'visible' : 'hidden',
            transition: 'visibility .28s',
          }}
        >
          <FilterPanel filters={filters} options={options} />
        </Box>
      </Box>

      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 1,
          mt: 2,
          minHeight: 36,
          fontFamily: WW.serif,
          fontSize: 16,
          color: WW.mute,
        }}
      >
        <Box component="span" aria-live="polite" sx={{ mr: 1 }}>
          {t(
            resultsCount === 1 ? 'lists.card.books' : 'lists.card.books.plural',
            { count: resultsCount }
          )}
        </Box>
        {active.map((f) => (
          <Box
            key={f.id}
            component="button"
            type="button"
            onClick={f.clear}
            aria-label={t('profile.filter.remove', { filter: f.label ?? '' })}
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.75,
              minHeight: 36,
              px: 1.5,
              border: 0,
              borderRadius: '12px',
              background: WW.tint,
              color: WW.lavender,
              fontFamily: WW.serif,
              fontSize: 15,
              cursor: 'pointer',
              ...pressSx,
            }}
          >
            {f.label}
            <LibraryIcon name="close" size={14} />
          </Box>
        ))}
        {active.length > 1 && (
          <Box
            component="button"
            type="button"
            onClick={filters.handleClearFilters}
            sx={{
              minHeight: 36,
              px: 1,
              border: 0,
              background: 'none',
              color: WW.lilac,
              fontFamily: WW.serif,
              fontSize: 15,
              cursor: 'pointer',
              '&:hover': { color: WW.lavender },
            }}
          >
            {t('profile.filter.clearAll')}
          </Box>
        )}
      </Box>
    </Box>
  );
};
