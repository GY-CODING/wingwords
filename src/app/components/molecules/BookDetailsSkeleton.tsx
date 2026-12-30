import { cardSx, pageSx } from '@/app/components/ww/tokens';
import { WwBone, WwBoneLines } from '@/app/components/ww/WwBone';
import { Box } from '@mui/material';
import React from 'react';

/** Same frame as the book page, so nothing jumps when it arrives. */
export default function BookDetailsSkeleton() {
  return (
    <Box aria-busy="true" sx={{ width: '100%' }}>
      <Box
        sx={{
          ...pageSx,
          height: { md: 620 },
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0,1fr)',
            md: 'minmax(0,1fr) minmax(0,560px)',
          },
          alignItems: 'center',
          gap: { xs: 3, md: 6 },
          pb: { xs: 3, md: 0 },
        }}
      >
        <Box
          sx={{
            height: { xs: 360, md: 'auto' },
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <WwBone
            r={8}
            sx={{
              width: { xs: 190, md: 270 },
              aspectRatio: '2 / 3',
              transform: 'perspective(900px) rotateY(16deg)',
            }}
          />
        </Box>
        <Box>
          <WwBone w={150} h={18} />
          <WwBone r={14} w="92%" sx={{ mt: 2, height: { xs: 42, md: 62 } }} />
          <WwBone w={210} h={24} sx={{ mt: 2 }} />
          <Box sx={{ display: 'flex', gap: 3.5, mt: 4 }}>
            <WwBone w={170} h={50} r={12} />
            <WwBone w={78} h={50} r={12} />
          </Box>
          <WwBone w={300} h={46} r={14} sx={{ mt: 3 }} />
        </Box>
      </Box>
      <Box
        sx={{
          ...pageSx,
          pt: { xs: 5, md: 10 },
          pb: { xs: 14, md: 15 },
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0,1fr)',
            md: 'minmax(0,1fr) 400px',
          },
          gap: { xs: 6, md: 8 },
          alignItems: 'start',
        }}
      >
        <Box>
          <WwBone w={190} h={40} r={12} />
          <WwBoneLines
            lines={7}
            h={17}
            gap={1.75}
            sx={{ mt: 3, maxWidth: 720 }}
          />
        </Box>
        <Box
          sx={{
            ...cardSx,
            p: { xs: 2.5, md: 3.5 },
            display: 'grid',
            gap: 2,
            order: { xs: -1, md: 0 },
          }}
        >
          <WwBone w="55%" h={26} />
          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
            {Array.from({ length: 4 }, (_, i) => (
              <WwBone key={i} h={72} r={16} />
            ))}
          </Box>
          <WwBone h={64} r={16} />
          <WwBone h={110} r={16} />
          <WwBone h={48} r={14} />
        </Box>
      </Box>
    </Box>
  );
}
