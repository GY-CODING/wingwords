'use client';

import { WwSection } from '@/app/components/ww/WwSection';
import { WW } from '@/app/components/ww/tokens';
import type { UserProfileBook } from '@/domain/user.model';
import { useTranslation } from '@/hooks/useTranslation';
import { calculateStats } from '@/utils/stats/calculateStats';
import { Box, Skeleton } from '@mui/material';
import React, { useMemo } from 'react';
import { AuthorShelves } from './AuthorShelves';
import { LibraryStory } from './LibraryStory';
import { PacePanel } from './PacePanel';
import { PagesPile } from './PagesPile';
import { RatingsChart } from './RatingsChart';
import { ReaderDna } from './ReaderDna';
import { statTextSx } from './StatPanel';
import { YearMonths } from './YearMonths';

interface ProfileStatsProps {
  books: UserProfileBook[];
  booksLoading: boolean;
}

export const ProfileStats: React.FC<ProfileStatsProps> = ({
  books,
  booksLoading,
}) => {
  const { t } = useTranslation();
  const stats = useMemo(() => calculateStats(books), [books]);

  return (
    <WwSection id="anio" title={t('profile.nav.stats')}>
      {booksLoading ? (
        <Box
          aria-busy="true"
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', md: '5fr 7fr' },
            gap: { xs: 2, md: 3 },
          }}
        >
          {[620, 620].map((height, i) => (
            <Skeleton
              key={i}
              variant="rounded"
              height={height}
              sx={{ bgcolor: WW.surface, borderRadius: '24px' }}
            />
          ))}
        </Box>
      ) : stats.totalBooks === 0 ? (
        <Box component="p" sx={{ ...statTextSx, fontSize: 18 }}>
          {t('stats.empty')}
        </Box>
      ) : (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: { xs: 6, md: 10 },
          }}
        >
          <YearMonths books={books} />
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'minmax(0,1fr)',
                md: 'minmax(0,5fr) minmax(0,7fr)',
              },
              gap: { xs: 2, md: 3 },
            }}
          >
            <PagesPile books={books} stats={stats} />
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'minmax(0,1fr)',
                gap: { xs: 2, md: 3 },
              }}
            >
              <RatingsChart ratings={stats.ratings} />
              <ReaderDna stats={stats} />
            </Box>
            <Box
              sx={{
                gridColumn: '1 / -1',
                display: 'grid',
                gridTemplateColumns: {
                  xs: 'minmax(0,1fr)',
                  md: 'minmax(0,7fr) minmax(0,5fr)',
                },
                gap: { xs: 2, md: 3 },
              }}
            >
              <LibraryStory books={books} stats={stats} />
              <PacePanel days={stats.avgReadingDays} />
            </Box>
          </Box>
          <AuthorShelves books={books} />
        </Box>
      )}
    </WwSection>
  );
};
