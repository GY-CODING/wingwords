import { Box, Typography } from '@mui/material';
import Link from 'next/link';
import React from 'react';
import { MonthWeek, WeekBar } from './monthDays';

// Same colours as the profile calendar.
export const READING = 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)';
export const FINISHED = 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
const LINE_HEIGHT = 13;
const LINE_GAP = 3;

const Line: React.FC<{ bar: WeekBar; lane: number }> = ({ bar, lane }) => (
  <Box
    component={Link}
    href={`/books/${bar.id}`}
    sx={{
      display: 'block',
      textDecoration: 'none',
      position: 'absolute',
      top: lane * (LINE_HEIGHT + LINE_GAP),
      left: `calc(${(bar.startCol / 7) * 100}% + 2px)`,
      width: `calc(${((bar.endCol - bar.startCol + 1) / 7) * 100}% - 4px)`,
      height: LINE_HEIGHT,
      background: bar.reading ? READING : FINISHED,
      opacity: 0.85,
      borderRadius: `${bar.startsHere ? 7 : 2}px ${bar.endsHere ? 7 : 2}px ${
        bar.endsHere ? 7 : 2
      }px ${bar.startsHere ? 7 : 2}px`,
      px: 0.75,
      overflow: 'hidden',
      whiteSpace: 'nowrap',
      textOverflow: 'ellipsis',
      textAlign: 'center',
      fontSize: 9,
      fontWeight: 600,
      lineHeight: `${LINE_HEIGHT}px`,
      color: '#fff',
      transition: 'opacity 0.2s',
      '&:hover, &:focus-visible': { opacity: 1 },
    }}
    aria-label={bar.title}
  >
    {bar.showTitle && bar.title}
  </Box>
);

export const Week: React.FC<{ week: MonthWeek }> = ({ week }) => (
  <Box>
    <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)' }}>
      {week.days.map((day, i) => (
        <Box
          key={day ? day.date.getDate() : `empty-${i}`}
          sx={{ display: 'grid', placeItems: 'center', height: 26 }}
        >
          {day && (
            <Box
              sx={{
                width: 22,
                height: 22,
                display: 'grid',
                placeItems: 'center',
                borderRadius: '50%',
                fontSize: 11,
                fontWeight: day.isToday ? 700 : 400,
                bgcolor: day.isToday ? '#9333ea' : 'transparent',
                color: day.isToday ? '#fff' : 'rgba(255,255,255,0.7)',
              }}
            >
              {day.date.getDate()}
            </Box>
          )}
        </Box>
      ))}
    </Box>
    {week.bars.length > 0 && (
      <Box
        sx={{
          position: 'relative',
          height: week.bars.length * (LINE_HEIGHT + LINE_GAP) - LINE_GAP + 4,
        }}
      >
        {week.bars.map((bar, lane) => (
          <Line key={bar.id} bar={bar} lane={lane} />
        ))}
      </Box>
    )}
    {week.hidden > 0 && (
      <Typography
        sx={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', pl: 0.5 }}
      >
        +{week.hidden}
      </Typography>
    )}
  </Box>
);
