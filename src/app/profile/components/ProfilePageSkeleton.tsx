import { CoverBones } from '@/app/components/ww/skeletons/CoverBones';
import { ShelfBone } from '@/app/components/ww/skeletons/ShelfBone';
import { PAGE_MAX, PAGE_X, pageSx, WW } from '@/app/components/ww/tokens';
import { WwBone, WwBoneLines } from '@/app/components/ww/WwBone';
import { Box } from '@mui/material';
import React from 'react';
import { LIBRARY_GRID_SX } from '@/app/components/ww/tokens';
import { StatusBones } from './ProfileHero/StatusBones';

/** Same shape as the profile: who, the shelf, the tabs and the library. */
export const ProfilePageSkeleton: React.FC = () => (
  <Box aria-busy="true" sx={{ width: '100%' }}>
    <Box
      sx={{
        width: '100%',
        maxWidth: PAGE_MAX,
        mx: 'auto',
        px: PAGE_X,
        py: { xs: 4, md: 5 },
        boxSizing: 'border-box',
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0,1fr)',
          lg: '440px minmax(0,1fr)',
        },
        gap: { xs: 4, lg: 6 },
        alignItems: 'center',
      }}
    >
      <Box sx={{ width: 'min(440px, 100%)' }}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: { xs: 2.25, sm: 3 },
          }}
        >
          <WwBone
            r="50%"
            sx={{ width: { xs: 76, sm: 104 }, height: { xs: 76, sm: 104 } }}
          />
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <WwBone w="75%" r={12} sx={{ height: { xs: 38, md: 48 } }} />
            <Box sx={{ display: 'flex', gap: 0.75, mt: 1.5 }}>
              <WwBone w={128} h={44} r={14} />
              <WwBone w={48} h={44} r={14} />
            </Box>
          </Box>
        </Box>
        <WwBoneLines lines={2} h={18} sx={{ mt: 3 }} />
        <StatusBones />
      </Box>
      <Box>
        <Box sx={{ height: { xs: 420, sm: 520, lg: 560 } }}>
          <ShelfBone />
        </Box>
        <Box sx={{ height: 38 }} />
      </Box>
    </Box>
    <Box sx={{ boxShadow: `0 1px 0 ${WW.raised}` }}>
      <Box
        sx={{
          ...pageSx,
          display: 'flex',
          gap: 1,
          py: 1.25,
          overflow: 'hidden',
        }}
      >
        {[106, 80, 132, 84, 100].map((w) => (
          <WwBone key={w} w={w} h={40} r={14} />
        ))}
      </Box>
    </Box>
    <Box sx={{ ...pageSx, pt: { xs: 5, md: 8 }, pb: { xs: 14, md: 15 } }}>
      <WwBone w={240} r={12} sx={{ height: { xs: 36, md: 48 }, mb: 4 }} />
      <CoverBones count={12} gridSx={LIBRARY_GRID_SX} />
    </Box>
  </Box>
);

export default ProfilePageSkeleton;
