import { lora } from '@/utils/fonts/fonts';
import { Box } from '@mui/material';

export interface SummaryPill {
  key: string;
  color: string;
  value: string | number;
  label: string;
}

/** "● 29 Finished": the summary above the calendar and the timeline, as in the app. */
export function SummaryPills({
  pills,
  justify = 'flex-start',
}: Readonly<{
  pills: SummaryPill[];
  justify?: 'flex-start' | 'flex-end' | 'center' | Record<string, string>;
}>) {
  return (
    <Box
      sx={{
        display: 'flex',
        gap: 1,
        justifyContent: justify,
        flexWrap: 'wrap',
      }}
    >
      {pills.map((p) => (
        <Box
          key={p.key}
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.9,
            height: 34,
            px: 1.5,
            borderRadius: 999,
            background: 'rgba(255, 255, 255, 0.04)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            fontFamily: lora.style.fontFamily,
            fontSize: 13.5,
            color: 'rgba(255, 255, 255, 0.6)',
          }}
        >
          <Box
            component="span"
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: p.color,
            }}
          />
          <Box
            component="span"
            sx={{
              color: '#fff',
              fontWeight: 700,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {p.value}
          </Box>
          {p.label}
        </Box>
      ))}
    </Box>
  );
}

export const SUMMARY_COLORS = {
  finished: '#5ee6a8',
  reading: '#818cf8',
  pages: '#fbbf24',
} as const;
