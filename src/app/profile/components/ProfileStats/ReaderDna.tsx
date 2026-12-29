'use client';

import { WW } from '@/app/components/ww/tokens';
import type { Stats } from '@/domain/stats.model';
import { useTranslation } from '@/hooks/useTranslation';
import { Box } from '@mui/material';
import React, { useState } from 'react';
import { DnaTrait, readerDna } from '../../utils/readingStats';
import { StatPanel, statTextSx } from './StatPanel';

const R = 112;
const point = (i: number, r: number) => {
  const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
  return [Math.cos(a) * r, Math.sin(a) * r] as const;
};
const ring = (r: number) =>
  Array.from({ length: 6 }, (_, i) => point(i, r).join(',')).join(' ');

/** Six reading habits as one shape; each habit explains itself when chosen. */
export const ReaderDna: React.FC<{ stats: Stats }> = ({ stats }) => {
  const { t } = useTranslation();
  const dna = readerDna(stats);
  const top = [...dna].sort((a, b) => b.score - a.score)[0];
  const [chosen, setChosen] = useState<DnaTrait | null>(null);
  const active = chosen ?? top.trait;

  if (stats.totalBooks === 0)
    return (
      <StatPanel title={t('stats.readerDna')}>
        <Box component="p" sx={{ ...statTextSx, mt: 2 }}>
          {t('stats.radar.noData')}
        </Box>
      </StatPanel>
    );

  return (
    <StatPanel title={t('stats.readerDna')}>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: { xs: 2, md: 4 },
          mt: 2,
        }}
      >
        <Box
          component="svg"
          viewBox="-124 -124 248 248"
          aria-hidden="true"
          sx={{ flex: '1 1 220px', maxWidth: 300, minWidth: 0, mx: 'auto' }}
        >
          <polygon points={ring(R)} fill={WW.raised} />
          <polygon points={ring(R * 0.66)} fill={WW.track} />
          <polygon points={ring(R * 0.33)} fill={WW.line} />
          <Box
            component="polygon"
            points={dna
              .map(({ score }, i) =>
                point(i, Math.max(score, 6) * (R / 100)).join(',')
              )
              .join(' ')}
            sx={{
              fill: 'rgba(147,51,234,.55)',
              stroke: WW.lilac,
              strokeWidth: 2.5,
              strokeLinejoin: 'round',
            }}
          />
          {dna.map(({ trait, score }, i) => {
            const [x, y] = point(i, Math.max(score, 6) * (R / 100));
            const on = trait === active;
            return (
              <Box
                key={trait}
                component="circle"
                cx={x}
                cy={y}
                r={on ? 9 : 5}
                sx={{
                  fill: on ? WW.ink : WW.lilac,
                  stroke: WW.surface,
                  strokeWidth: 2,
                  transition: 'r .2s, fill .2s',
                }}
              />
            );
          })}
        </Box>
        <Box
          role="group"
          aria-label={t('stats.readerDna')}
          sx={{
            flex: '1 1 240px',
            minWidth: 0,
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0,1fr))',
            gap: '4px',
          }}
        >
          {dna.map(({ trait, score }) => {
            const on = trait === active;
            return (
              <Box
                key={trait}
                component="button"
                type="button"
                aria-pressed={on}
                onClick={() => setChosen(trait)}
                onPointerEnter={() => setChosen(trait)}
                onFocus={() => setChosen(trait)}
                sx={{
                  textAlign: 'left',
                  px: 1.5,
                  py: 1,
                  border: 0,
                  borderRadius: '14px',
                  background: on ? WW.raised : 'transparent',
                  color: on ? WW.ink : WW.soft,
                  fontFamily: WW.serif,
                  fontSize: 16,
                  cursor: 'pointer',
                  transition: 'background-color .2s, color .2s',
                  '&:focus-visible': { outline: `2px solid ${WW.lilac}` },
                }}
              >
                {t(`stats.radar.${trait}`)}
                <Box
                  component="span"
                  sx={{
                    display: 'block',
                    fontSize: 24,
                    fontWeight: 600,
                    fontVariantNumeric: 'tabular-nums',
                    color: on ? WW.ink : WW.mute,
                  }}
                >
                  {score}
                </Box>
              </Box>
            );
          })}
        </Box>
      </Box>
      <Box
        component="p"
        aria-live="polite"
        sx={{ ...statTextSx, mt: 2.5, minHeight: 48 }}
      >
        {t(`stats.radar.tooltip.${active}`)}
      </Box>
    </StatPanel>
  );
};
