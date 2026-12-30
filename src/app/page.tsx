'use client';

import { useGyCodingUser } from '@/contexts/GyCodingUserContext';
import { librarySnapshot } from '@/hooks/books/librarySnapshot';
import { Box, CircularProgress } from '@mui/material';
import { useEffect, useState } from 'react';
import { LandingPage } from './components/organisms/Landing';
import DashboardPage from './dashboard/page';

export default function Home() {
  const { user, isLoading } = useGyCodingUser();
  // Someone who was here before waits on their home, and a new visitor does not
  // see a home that is not theirs. Read after mounting: the server cannot know.
  const [returning, setReturning] = useState(false);
  useEffect(() => setReturning(librarySnapshot.exists()), []);

  if (user || (isLoading && returning)) return <DashboardPage />;

  if (isLoading) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <CircularProgress size={40} sx={{ color: '#9333ea', mt: '-80px' }} />
      </Box>
    );
  }

  return <LandingPage />;
}
