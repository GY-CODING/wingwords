'use client';

import { WwStars } from '@/app/components/ww/WwStars';
import { displaySx, WW } from '@/app/components/ww/tokens';
import type { Stats } from '@/domain/stats.model';
import { useTranslation } from '@/hooks/useTranslation';
import { Box } from '@mui/material';
import React from 'react';
import { ratingSteps } from '../../utils/readingStats';
import { StatPanel, statTextSx } from './StatPanel';

export const RatingsChart: React.FC<{ ratings: Stats['ratings'] }> = ({
  ratings,
}) => {
  const { t, locale } = useTranslation();
  const steps = ratingSteps(ratings.distribution);
  const max = Math.max(1, ...steps.map((s) => s.count));

  return (
    <StatPanel title={t('stats.ratingStats')}>
      {ratings.totalRatedBooks === 0 ? (
        <Box component="p" sx={{ ...statTextSx, mt: 2 }}>
          {t('stats.rating.noData')}
        </Box>
      ) : (
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'flex-end',
            gap: { xs: 3, md: 5 },
            mt: 'auto',
            pt: 3,
          }}
        >
          <Box sx={{ flex: '0 0 auto' }}>
            <Box component="p" sx={{ ...displaySx, fontSize: 76 }}>
              {ratings.averageRating.toLocaleString(locale)}
            </Box>
            <Box sx={{ mt: 1.5 }}>
              <WwStars
                value={ratings.averageRating}
                size={20}
                label={t('ww.rating.of5', { rating: ratings.averageRating })}
              />
            </Box>
            <Box component="p" sx={{ ...statTextSx, mt: 1 }}>
              {t('stats.rating.count', { count: ratings.totalRatedBooks })}
            </Box>
          </Box>
          <Box
            component="ol"
            sx={{
              listStyle: 'none',
              m: 0,
              p: 0,
              flex: '1 1 300px',
              minWidth: 0,
              height: 210,
              display: 'grid',
              gridTemplateColumns: 'repeat(10, minmax(0,1fr))',
              gap: { xs: '4px', md: '8px' },
            }}
          >
            {steps.map(({ stars, count }, i) => (
              <Box
                component="li"
                key={stars}
                aria-label={`${t('ww.rating.of5', { rating: stars })}: ${count}`}
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                  gap: 0.75,
                  fontFamily: WW.serif,
                  fontVariantNumeric: 'tabular-nums',
                  '&:hover .ww-bar': { background: WW.lilac },
                }}
              >
                <Box
                  component="span"
                  sx={{
                    fontSize: 14,
                    color: count === max ? WW.ink : WW.mute,
                    visibility: count ? 'visible' : 'hidden',
                  }}
                >
                  {count}
                </Box>
                <Box
                  className="ww-bar"
                  sx={{
                    width: '100%',
                    height: Math.max(4, (count / max) * 150),
                    background: count ? WW.purple : WW.track,
                    borderRadius: '6px 6px 2px 2px',
                    animationDelay: `${i * 0.03}s`,
                    transition: 'background-color .2s',
                  }}
                />
                <Box component="span" sx={{ fontSize: 14, color: WW.mute }}>
                  {Number.isInteger(stars) ? stars : '\u00a0'}
                </Box>
              </Box>
            ))}
          </Box>
        </Box>
      )}
    </StatPanel>
  );
};
