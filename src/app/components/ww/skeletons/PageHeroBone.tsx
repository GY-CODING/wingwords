import { Box } from '@mui/material';
import React from 'react';
import { pageSx } from '../tokens';
import { WwBone } from '../WwBone';

/** The centred opening of the catalogue and the community. */
export const PageHeroBone: React.FC = () => (
  <Box
    aria-busy="true"
    sx={{
      ...pageSx,
      minHeight: '100vh',
      pt: { xs: 5, md: 9 },
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
    }}
  >
    <WwBone w={680} r={16} sx={{ height: { xs: 48, md: 88 } }} />
    <WwBone w={440} h={22} sx={{ mt: 3 }} />
    <WwBone w={620} h={60} r={18} sx={{ mt: 4 }} />
    <WwBone w={210} h={48} r={16} sx={{ mt: 2 }} />
  </Box>
);
