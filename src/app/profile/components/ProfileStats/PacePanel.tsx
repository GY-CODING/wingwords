'use client';

import { displaySx, WW } from '@/app/components/ww/tokens';
import { useTranslation } from '@/hooks/useTranslation';
import { Box } from '@mui/material';
import React from 'react';
import { PACES, pacePosition, paceOf } from '../../utils/readingStats';
import { StatPanel, statTextSx } from './StatPanel';

const NAMES = {
  speed: 'stats.avg.speedReader',
  steady: 'stats.avg.steadyReader',
  casual: 'stats.avg.casualReader',
  slow: 'stats.avg.slowSteady',
} as const;
const HEIGHTS = [64, 46, 30, 16];

export const PacePanel: React.FC<{ days: number }> = ({ days }) => {
  const { t } = useTranslation();
  const pace = paceOf(days);

  return (
    <StatPanel title={t('stats.readingPace')}>
      {days <= 0 ? (
        <Box component="p" sx={{ ...statTextSx, mt: 2 }}>
          {t('stats.avg.noData')}
        </Box>
      ) : (
        <>
          <Box
            component="p"
            sx={{ ...displaySx, mt: 2, fontSize: { xs: 34, md: 44 } }}
          >
            {t(NAMES[pace])}
          </Box>
          <Box component="p" sx={{ ...statTextSx, mt: 1, fontSize: 18 }}>
            {t('stats.avg.lead', { days })}
          </Box>
          <Box sx={{ position: 'relative', mt: 'auto', pt: 5 }}>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(4, minmax(0,1fr))',
                gap: '4px',
                alignItems: 'end',
              }}
            >
              {PACES.map((p, i) => (
                <Box key={p}>
                  <Box
                    sx={{
                      height: HEIGHTS[i],
                      borderRadius: '8px 8px 3px 3px',
                      background: p === pace ? WW.purple : WW.track,
                    }}
                  />
                  <Box
                    sx={{
                      mt: 1,
                      fontFamily: WW.serif,
                      fontSize: { xs: 13, md: 15 },
                      lineHeight: 1.3,
                      color: p === pace ? WW.ink : WW.mute,
                    }}
                  >
                    {t(`stats.avg.scale.${p}`)}
                  </Box>
                </Box>
              ))}
            </Box>
            <Box
              aria-hidden="true"
              sx={{
                position: 'absolute',
                top: 16,
                bottom: 0,
                left: `${pacePosition(days) * 100}%`,
                width: 3,
                height: 88,
                ml: '-1.5px',
                borderRadius: '2px',
                background: WW.ink,
              }}
            />
          </Box>
        </>
      )}
    </StatPanel>
  );
};
