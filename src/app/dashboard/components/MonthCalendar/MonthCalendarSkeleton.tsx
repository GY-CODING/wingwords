import { Box, Skeleton } from '@mui/material';
import { range } from '@/utils/functions/range';

const FILL = { bgcolor: 'rgba(255,255,255,0.08)' } as const;
// Where the fake reading line of each week starts and ends (out of 7 columns).
const LINES: [number, number][] = [
  [1, 5],
  [3, 8],
  [1, 4],
  [4, 8],
  [1, 3],
];

/** Weekday row and five weeks with one line each, the size of the real grid. */
export const MonthCalendarSkeleton = () => (
  <Box aria-hidden sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
      {range(7).map((i) => (
        <Skeleton
          key={i}
          variant="rounded"
          width={14}
          height={8}
          sx={{ mx: 'auto', ...FILL }}
        />
      ))}
    </Box>
    {range(LINES.length).map((week) => (
      <Box
        key={week}
        sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}
      >
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
          {range(7).map((d) => (
            <Skeleton
              key={d}
              variant="rounded"
              width={12}
              height={10}
              sx={{ mx: 'auto', ...FILL }}
            />
          ))}
        </Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
          <Skeleton
            variant="rounded"
            height={13}
            sx={{
              gridColumn: `${LINES[week][0]} / ${LINES[week][1]}`,
              borderRadius: '7px',
              bgcolor: 'rgba(147,51,234,0.16)',
            }}
          />
        </Box>
      </Box>
    ))}
  </Box>
);
