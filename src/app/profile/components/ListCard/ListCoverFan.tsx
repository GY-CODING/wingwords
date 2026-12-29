import { Box } from '@mui/material';
import Image from 'next/image';
import React from 'react';
import { range } from '@/utils/functions/range';

interface ListCoverFanProps {
  /** Up to three covers, in list order. */
  coverUrls: string[];
  coverWidth: number;
}

/** First book in the middle, second on the left, third on the right (as in the apps). */
const spreadFor = (index: number, count: number): number => {
  if (count === 3) return [0, -1, 1][index];
  if (count === 2) return [0.5, -0.5][index];
  return 0;
};

/**
 * The covers fanned out from the bottom, same geometry as `ListCoverFan` in the
 * apps. The side covers, tilted 9° from the bottom, reach 1.18 covers from the
 * middle (0.84 with two at 4.5°): the box is that wide so none is cut or leaves the card.
 */
export function ListCoverFan({
  coverUrls,
  coverWidth,
}: Readonly<ListCoverFanProps>) {
  const shown = coverUrls.slice(0, 3);
  const coverHeight = coverWidth * 1.5;
  const widthFactor = { 3: 2.4, 2: 1.72 }[shown.length] ?? 1.1;

  return (
    <Box
      aria-hidden
      sx={{
        position: 'relative',
        flexShrink: 0,
        width: coverWidth * widthFactor,
        height: coverHeight + 24,
      }}
    >
      {range(shown.length).map((index) => {
        const url = shown[index];
        const spread = spreadFor(index, shown.length);
        return (
          <Box
            key={index}
            sx={{
              position: 'absolute',
              left: '50%',
              top: 12,
              width: coverWidth,
              height: coverHeight,
              zIndex: index === 0 ? 2 : 1,
              transform: `translateX(calc(-50% + ${spread * coverWidth * 0.45}px)) translateY(${Math.abs(spread) * 6}px) rotate(${spread * 9}deg)`,
              transformOrigin: 'bottom center',
              borderRadius: '8px',
              overflow: 'hidden',
              border: '1px solid rgba(255,255,255,0.1)',
              boxShadow: '0 4px 14px rgba(0,0,0,0.5)',
              background: 'rgba(168,85,247,0.06)',
            }}
          >
            <Image
              src={url}
              alt=""
              fill
              sizes={`${coverWidth}px`}
              style={{ objectFit: 'cover' }}
              unoptimized
            />
          </Box>
        );
      })}
    </Box>
  );
}
