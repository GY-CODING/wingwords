import { CoverBones } from '@/app/components/ww/skeletons/CoverBones';
import { SOLID_BONE, WwBone, WwBoneLines } from '@/app/components/ww/WwBone';
import { Box } from '@mui/material';
import React from 'react';

const FAN = [-22, -11, 0, 11, 22];

/** The header with its fan of covers, and the books under it. */
export const ListDetailSkeleton: React.FC = () => (
  <Box aria-busy="true">
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0,1fr)',
          md: 'minmax(0,1.3fr) minmax(0,1fr)',
        },
        gap: { xs: 2, md: 6 },
        alignItems: 'center',
      }}
    >
      <Box>
        <WwBone w="80%" r={14} sx={{ height: { xs: 44, md: 72 } }} />
        <WwBoneLines lines={2} h={20} sx={{ mt: 2.5, maxWidth: 560 }} />
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 3 }}>
          <WwBone w={76} h={76} r="50%" />
          <WwBone w={130} h={20} />
        </Box>
        <Box sx={{ display: 'flex', gap: 1.25, mt: 3.5 }}>
          <WwBone w={150} h={44} r={14} />
          <WwBone w={100} h={44} r={14} />
        </Box>
      </Box>
      <Box sx={{ position: 'relative', height: { xs: 240, md: 380 } }}>
        {FAN.map((deg) => (
          <WwBone
            key={deg}
            sx={{
              ...SOLID_BONE,
              position: 'absolute',
              left: '50%',
              bottom: '10%',
              width: 'auto',
              height: '72%',
              aspectRatio: '2 / 3',
              transformOrigin: '50% 120%',
              transform: `translateX(-50%) rotate(${deg}deg)`,
            }}
          />
        ))}
      </Box>
    </Box>
    <Box sx={{ mt: { xs: 5, md: 9 } }}>
      <CoverBones
        count={10}
        gridSx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(2, minmax(0,1fr))',
            sm: 'repeat(3, minmax(0,1fr))',
            lg: 'repeat(5, minmax(0,1fr))',
          },
          gap: { xs: '32px 18px', md: '48px 32px' },
        }}
      />
    </Box>
  </Box>
);
