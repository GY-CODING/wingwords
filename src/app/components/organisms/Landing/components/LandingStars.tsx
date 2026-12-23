import StarRoundedIcon from '@mui/icons-material/StarRounded';
import { Box } from '@mui/material';
import { WW } from '../landingTokens';

interface LandingStarsProps {
  value: number;
  size?: number;
  onChange?: (value: number) => void;
  label?: string;
}

/** Your own rating, in purple (yellow is only for a book's average). */
export const LandingStars = ({
  value,
  size = 22,
  onChange,
  label,
}: LandingStarsProps) => (
  <Box
    role={onChange ? 'radiogroup' : 'img'}
    aria-label={label}
    sx={{ display: 'inline-flex', gap: 0.25 }}
  >
    {[1, 2, 3, 4, 5].map((n) => {
      const fill = Math.max(0, Math.min(1, value - (n - 1)));
      const star = (
        <Box sx={{ position: 'relative', width: size, height: size }}>
          <StarRoundedIcon
            sx={{
              position: 'absolute',
              inset: 0,
              fontSize: size,
              color: 'rgba(255,255,255,0.14)',
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              width: `${fill * 100}%`,
              overflow: 'hidden',
              transition: 'width 0.25s ease-out',
            }}
          >
            <StarRoundedIcon
              sx={{
                fontSize: size,
                color: WW.purpleLight,
                filter: 'drop-shadow(0 0 6px rgba(168,85,247,0.6))',
              }}
            />
          </Box>
        </Box>
      );
      return onChange ? (
        <Box
          key={n}
          component="button"
          type="button"
          role="radio"
          aria-checked={Math.round(value) === n}
          aria-label={`${n}`}
          onClick={() => onChange(n)}
          sx={{
            p: 0.5,
            m: -0.25,
            border: 0,
            background: 'none',
            cursor: 'pointer',
            borderRadius: '8px',
            transition: 'transform 0.12s ease-out',
            '&:active': { transform: 'scale(0.9)' },
            '&:focus-visible': { outline: `2px solid ${WW.lilac}` },
          }}
        >
          {star}
        </Box>
      ) : (
        <Box key={n}>{star}</Box>
      );
    })}
  </Box>
);
