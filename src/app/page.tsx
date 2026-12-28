'use client';

import { useGyCodingUser } from '@/contexts/GyCodingUserContext';
import { Box, CircularProgress } from '@mui/material';
import { Suspense } from 'react';
import { LandingPage } from './components/organisms/Landing';
import DashboardPage from './dashboard/page';

const LoadingSkeleton = () => (
  <Box
    sx={{
      minHeight: '100vh',
      backgroundColor: '#0A0A0A',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}
  >
    <CircularProgress
      size={40}
      thickness={4}
      sx={{
        color: '#9333ea',
        marginTop: '-80px',
      }}
    />
  </Box>
);

export default function Home() {
  const { user, isLoading } = useGyCodingUser();

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (user) {
    return (
      <Box
        sx={{
          height: '90vh',
        }}
      >
        <Suspense fallback={<LoadingSkeleton />}>
          <DashboardPage />
        </Suspense>
      </Box>
    );
  }

  return <LandingPage />;
}
