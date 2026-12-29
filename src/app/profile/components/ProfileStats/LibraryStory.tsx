'use client';

import { WwCover } from '@/app/components/ww/WwCover';
import { WW } from '@/app/components/ww/tokens';
import type { UserProfileBook } from '@/domain/user.model';
import type { Stats } from '@/domain/stats.model';
import { useTranslation } from '@/hooks/useTranslation';
import { toSceneBook } from '@/utils/three/sceneBooks';
import { EBookStatus } from '@gycoding/nebula';
import { Box } from '@mui/material';
import Link from 'next/link';
import React from 'react';
import { StatPanel, statTextSx } from './StatPanel';

const STATUSES = [
  { id: EBookStatus.READ, label: 'stats.status.read', color: WW.purple },
  {
    id: EBookStatus.READING,
    label: 'stats.status.reading',
    color: WW.lavender,
  },
  {
    id: EBookStatus.WANT_TO_READ,
    label: 'stats.status.wantToRead',
    color: '#5B4A73',
  },
  {
    id: 'NOT_FINISHED',
    label: 'book.rating.status.notFinished',
    color: WW.lineStrong,
  },
] as const;

/** Where the library stands: how it splits, what gets finished and the longest read. */
export const LibraryStory: React.FC<{
  books: UserProfileBook[];
  stats: Stats;
}> = ({ books, stats }) => {
  const { t, locale } = useTranslation();
  const parts = STATUSES.map((s) => ({
    ...s,
    count: stats.bookStatus[s.id] ?? 0,
  })).filter((s) => s.count > 0);
  const total = parts.reduce((n, p) => n + p.count, 0);
  const found = books.find((b) => b.title === stats.longestBook?.title);
  const longest = found && toSceneBook(found);

  return (
    <StatPanel title={t('stats.bookStatus')}>
      {total === 0 ? (
        <Box component="p" sx={{ ...statTextSx, mt: 2 }}>
          {t('stats.donut.noData')}
        </Box>
      ) : (
        <>
          <Box
            aria-hidden="true"
            sx={{ display: 'flex', gap: '3px', height: 56, mt: 3 }}
          >
            {parts.map((p) => (
              <Box
                key={p.id}
                sx={{
                  flex: `${p.count} 0 8px`,
                  background: p.color,
                  borderRadius: '6px',
                }}
              />
            ))}
          </Box>
          <Box
            component="ul"
            sx={{
              listStyle: 'none',
              m: '16px 0 0',
              p: 0,
              display: 'flex',
              flexWrap: 'wrap',
              gap: '10px 24px',
            }}
          >
            {parts.map((p) => (
              <Box
                component="li"
                key={p.id}
                sx={{
                  ...statTextSx,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                }}
              >
                <Box
                  component="span"
                  sx={{
                    width: 12,
                    height: 12,
                    borderRadius: '4px',
                    background: p.color,
                  }}
                />
                {t(p.label)}
                <Box component="strong" sx={{ color: WW.ink }}>
                  {p.count}
                </Box>
              </Box>
            ))}
          </Box>
        </>
      )}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 3,
          mt: 'auto',
          pt: 4,
        }}
      >
        {longest && (
          <Box
            component={Link}
            href={`/books/${longest.id}`}
            aria-label={longest.title}
            sx={{
              flexShrink: 0,
              boxShadow: '0 18px 36px rgba(0,0,0,.5)',
              transition: `transform .25s ${WW.ease}`,
              '@media (hover:hover) and (pointer:fine)': {
                '&:hover': { transform: 'rotate(-3deg) scale(1.04)' },
              },
            }}
          >
            <WwCover
              src={longest.imageUrl}
              title={longest.title}
              color={longest.color}
              width={104}
            />
          </Box>
        )}
        <Box
          component="p"
          sx={{ ...statTextSx, fontSize: { xs: 17, md: 20 }, minWidth: 0 }}
        >
          {t('stats.story.finish', { percent: stats.readingCompletionRate })}{' '}
          {t('stats.story.reviews', { count: stats.reviewedBooks })}{' '}
          {t('stats.story.series', { count: stats.seriesTracked })}{' '}
          {stats.longestBook &&
            t('stats.story.longest', {
              title: longest?.title ?? stats.longestBook.title,
              pages: stats.longestBook.pages.toLocaleString(locale),
            })}
        </Box>
      </Box>
    </StatPanel>
  );
};
