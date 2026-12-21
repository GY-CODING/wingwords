import { Box, Skeleton } from '@mui/material';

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
      {Array.from({ length: 7 }, (_, i) => (
        <Skeleton
          key={`wd-${i}`}
          variant="rounded"
          width={14}
          height={8}
          sx={{ mx: 'auto', ...FILL }}
        />
      ))}
    </Box>
    {LINES.map(([start, end], week) => (
      <Box
        key={`week-${week}`}
        sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}
      >
        <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
          {Array.from({ length: 7 }, (_, d) => (
            <Skeleton
              key={`d-${week}-${d}`}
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
              gridColumn: `${start} / ${end}`,
              borderRadius: '7px',
              bgcolor: 'rgba(147,51,234,0.16)',
            }}
          />
        </Box>
      </Box>
    ))}
  </Box>
);
