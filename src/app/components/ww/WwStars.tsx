import { Box } from '@mui/material';
import React, { useId } from 'react';
import { WW } from './tokens';

interface WwStarsProps {
  value: number;
  /** Your own rating is purple; the book's average is yellow. */
  tone?: 'mine' | 'average';
  size?: number;
  label: string;
}

const STAR =
  'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z';

export const WwStars: React.FC<WwStarsProps> = ({
  value,
  tone = 'mine',
  size = 16,
  label,
}) => {
  const color = tone === 'mine' ? WW.violet : WW.yellow;
  const halfId = useId();
  return (
    <Box
      component="span"
      role="img"
      aria-label={label}
      sx={{ display: 'inline-flex', gap: '2px', color }}
    >
      {[1, 2, 3, 4, 5].map((i) => (
        <svg
          key={i}
          width={size}
          height={size}
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          {value >= i - 0.5 && value < i && (
            <>
              <clipPath id={halfId}>
                <rect width="12" height="24" />
              </clipPath>
              <path d={STAR} fill="currentColor" clipPath={`url(#${halfId})`} />
            </>
          )}
          <path
            d={STAR}
            fill={value >= i ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      ))}
    </Box>
  );
};
