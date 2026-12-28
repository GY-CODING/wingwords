import { Box, Container } from '@mui/material';
import React from 'react';
import { ULTRAWIDE, ULTRAWIDE_WIDTH } from '@/utils/layout/bigScreen';
import {
  PROFILE_BIG_COLUMNS,
  PROFILE_BIG_ZOOM,
  PROFILE_MAX_WIDTH,
  PROFILE_SIDE_WIDTH,
  PROFILE_TWO_COLUMNS,
} from '../utils/profileLayout';
import { ProfileSideSkeleton } from './ProfileSideColumn/ProfileSideSkeleton';

interface ProfileSkeletonLayoutProps {
  /** Header (and tabs) shown above the content when the page is stacked. */
  stackedHeader: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Same frame as `ProfileLayout`: stacked on phones and upright screens, the
 * header on the left in landscape, so the page doesn't jump when it loads.
 */
export const ProfileSkeletonLayout: React.FC<ProfileSkeletonLayoutProps> = ({
  stackedHeader,
  children,
}) => (
  <Container
    maxWidth={false}
    sx={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-start',
      minHeight: '70vh',
      paddingTop: { xs: 2, md: 4 },
    }}
  >
    <Box
      sx={{
        width: '100%',
        maxWidth: 1200,
        mx: 'auto',
        '@media (min-width: 1700px)': { maxWidth: PROFILE_MAX_WIDTH },
        [ULTRAWIDE]: { maxWidth: ULTRAWIDE_WIDTH },
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'stretch',
        [PROFILE_TWO_COLUMNS]: {
          display: 'grid',
          gridTemplateColumns: `${PROFILE_SIDE_WIDTH} minmax(0, 1fr)`,
          columnGap: 'clamp(24px, 2vw, 48px)',
          alignItems: 'start',
        },
        ...PROFILE_BIG_COLUMNS,
      }}
    >
      <Box
        sx={{
          display: 'none',
          [PROFILE_TWO_COLUMNS]: { display: 'block', ...PROFILE_BIG_ZOOM },
        }}
      >
        <ProfileSideSkeleton />
      </Box>
      <Box sx={{ minWidth: 0 }}>
        <Box sx={{ [PROFILE_TWO_COLUMNS]: { display: 'none' } }}>
          {stackedHeader}
        </Box>
        {children}
      </Box>
    </Box>
  </Container>
);
