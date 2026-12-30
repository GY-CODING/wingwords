import { WW } from '@/app/components/ww/tokens';
import { WwBone, WwBoneLines } from '@/app/components/ww/WwBone';
import { Box } from '@mui/material';
import React from 'react';

/** A month of the diary: its name and what happened in it. */
export const ActivityBones: React.FC = () => (
  <Box
    aria-busy="true"
    sx={{
      display: 'grid',
      gridTemplateColumns: {
        xs: 'minmax(0,1fr)',
        md: '240px minmax(0,1fr)',
      },
      gap: { xs: 2, md: 5 },
    }}
  >
    <WwBone w={170} r={12} sx={{ height: { xs: 32, md: 78 } }} />
    <Box sx={{ display: 'grid', gap: 1.5, minWidth: 0 }}>
      {Array.from({ length: 5 }, (_, i) => (
        <Box
          key={i}
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '72px minmax(0,1fr)',
              sm: '92px minmax(0,1fr) 66px',
            },
            columnGap: { xs: 2, md: 3 },
            rowGap: 1,
            alignItems: 'center',
            p: { xs: 1.5, md: 2 },
            borderRadius: '24px',
            background: WW.surface,
          }}
        >
          <WwBone r={5} sx={{ aspectRatio: '2 / 3' }} />
          <Box>
            <WwBoneLines lines={2} h={18} />
            <WwBone w={130} h={15} sx={{ mt: 2 }} />
          </Box>
          <WwBone
            w={66}
            h={44}
            r={14}
            sx={{ gridColumn: { xs: 2, sm: 'auto' } }}
          />
        </Box>
      ))}
    </Box>
  </Box>
);
