import { WwCover } from '@/app/components/ww/WwCover';
import { WW } from '@/app/components/ww/tokens';
import { Box } from '@mui/material';
import React from 'react';

/** Degrees of each cover, closed and open: the first one never leans. */
const REST = [0, -13, -34];
const OPEN = [0, -29, -60];
export const SPREAD_COVERS = REST.length;

/**
 * Covers standing at the right edge of a card and half out of it. They share
 * the corner they lean on, and `.list-card:hover` opens them towards the text.
 * Its parent is the size container.
 */
export const ListCoverSpread: React.FC<{ coverUrls: string[] }> = ({
  coverUrls,
}) => (
  <>
    {coverUrls.slice(0, SPREAD_COVERS).map((url, i) => (
      <Box
        key={`${i}-${url}`}
        aria-hidden
        sx={{
          position: 'absolute',
          right: 0,
          bottom: '9%',
          width: { xs: 'min(25cqw, 116px)', sm: '21cqw' },
          zIndex: SPREAD_COVERS - i,
          pointerEvents: 'none',
          transformOrigin: '88% 100%',
          transform: `rotate(${REST[i]}deg)`,
          boxShadow: '0 12px 28px rgba(0,0,0,.5)',
          borderRadius: '6px',
          transition: `transform .5s ${WW.ease}`,
          '@media (hover:hover) and (pointer:fine) and (prefers-reduced-motion: no-preference)':
            {
              '.list-card:hover &, .list-card:focus-within &': {
                transform: `translateX(-6cqw) rotate(${OPEN[i]}deg)`,
              },
            },
        }}
      >
        <WwCover src={url} title="" width="100%" radius={6} />
      </Box>
    ))}
  </>
);
