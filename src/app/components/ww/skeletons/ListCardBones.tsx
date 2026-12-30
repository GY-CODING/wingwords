import { cardSx } from '@/app/components/ww/tokens';
import { SOLID_BONE, WwBone, WwBoneLines } from '@/app/components/ww/WwBone';
import { Box } from '@mui/material';
import React from 'react';
import {
  LIST_CARD_SX,
  LISTS_GRID_SX,
} from '@/app/profile/components/ListsTab/SortableListsGrid';

/** Lists as they will be: name and progress, with the covers on the right. */
export const ListCardBones: React.FC = () => (
  <Box aria-busy="true" sx={LISTS_GRID_SX}>
    {Array.from({ length: 4 }, (_, i) => (
      <Box
        key={i}
        sx={{
          ...LIST_CARD_SX,
          position: 'relative',
        }}
      >
        <Box
          sx={{
            ...cardSx,
            width: { xs: '90%', sm: '87%' },
            height: { xs: 172, sm: 232 },
            boxSizing: 'border-box',
            p: { xs: 2, sm: 3.5 },
            pr: { xs: '20%', sm: '16%' },
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <WwBone h={28} w="85%" />
          <WwBoneLines lines={2} sx={{ mt: 1.75 }} />
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              mt: 'auto',
            }}
          >
            <WwBone w={54} h={54} r="50%" />
            <WwBone w={90} h={16} />
          </Box>
        </Box>
        <WwBone
          r={6}
          sx={{
            ...SOLID_BONE,
            position: 'absolute',
            right: 0,
            top: '12%',
            width: '26%',
            aspectRatio: '2 / 3',
          }}
        />
      </Box>
    ))}
  </Box>
);
