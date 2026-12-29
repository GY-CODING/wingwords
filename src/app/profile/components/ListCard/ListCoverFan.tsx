import { WwCover } from '@/app/components/ww/WwCover';
import { WW } from '@/app/components/ww/tokens';
import { Box } from '@mui/material';
import React from 'react';

interface ListCoverFanProps {
  /** Up to five covers, in list order. */
  coverUrls: string[];
}

/** Covers held like a hand of cards; `.list-card:hover` opens the hand. */
export function ListCoverFan({ coverUrls }: ListCoverFanProps) {
  const middle = (coverUrls.length - 1) / 2;
  return (
    <Box
      aria-hidden
      sx={{
        position: 'relative',
        width: '100%',
        height: '100%',
        containerType: 'size',
      }}
    >
      {coverUrls.map((url, i) => {
        const at = i - middle;
        return (
          <Box
            key={`${i}-${url}`}
            style={{ '--at': at } as React.CSSProperties}
            sx={{
              position: 'absolute',
              left: '50%',
              bottom: '4%',
              width: 'min(38cqw, 48cqh)',
              ml: 'calc(min(38cqw, 48cqh) / -2)',
              zIndex: coverUrls.length - i,
              transformOrigin: '50% 150%',
              transform: 'rotate(calc(var(--at) * 11deg))',
              boxShadow: '0 12px 28px rgba(0,0,0,.5)',
              borderRadius: '6px',
              transition: `transform .35s ${WW.ease}`,
              '@media (hover:hover) and (pointer:fine) and (prefers-reduced-motion: no-preference)':
                {
                  '.list-card:hover &': {
                    transform:
                      'rotate(calc(var(--at) * 16deg)) translateY(-6%)',
                  },
                },
            }}
          >
            <WwCover src={url} title="" width="100%" radius={6} />
          </Box>
        );
      })}
    </Box>
  );
}
