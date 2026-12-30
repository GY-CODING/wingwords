import { cardSx } from '@/app/components/ww/tokens';
import { WwBone, WwBoneLines } from '@/app/components/ww/WwBone';
import { Box } from '@mui/material';
import React from 'react';

const MONTHS = [90, 170, 120, 220, 150, 80, 200, 250, 130, 180, 110, 160];

const Panel: React.FC<{ height: number; children: React.ReactNode }> = ({
  height,
  children,
}) => (
  <Box
    sx={{
      ...cardSx,
      height,
      boxSizing: 'border-box',
      p: { xs: 2.5, md: 3.5 },
      display: 'flex',
      flexDirection: 'column',
      gap: 2.5,
    }}
  >
    <WwBone w="60%" h={28} />
    {children}
  </Box>
);

/** The year in columns and the panels under it. */
export const StatsBones: React.FC = () => (
  <Box aria-busy="true" sx={{ display: 'grid', gap: { xs: 6, md: 10 } }}>
    <Box>
      <WwBoneLines lines={2} h={36} sx={{ maxWidth: 720 }} />
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(12, minmax(0,1fr))',
          columnGap: { xs: '4px', sm: '10px', md: '18px' },
          alignItems: 'end',
          height: 300,
          mt: 5,
        }}
      >
        {MONTHS.map((h) => (
          <WwBone key={h} h={h} r={6} />
        ))}
      </Box>
    </Box>
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0,1fr)',
          md: 'minmax(0,5fr) minmax(0,7fr)',
        },
        gap: { xs: 2, md: 3 },
      }}
    >
      <Panel height={620}>
        <WwBone r={16} sx={{ flex: 1 }} />
      </Panel>
      <Box sx={{ display: 'grid', gap: { xs: 2, md: 3 } }}>
        <Panel height={298}>
          <WwBoneLines lines={5} h={22} />
        </Panel>
        <Panel height={298}>
          <WwBone r={16} sx={{ flex: 1 }} />
        </Panel>
      </Box>
    </Box>
  </Box>
);
