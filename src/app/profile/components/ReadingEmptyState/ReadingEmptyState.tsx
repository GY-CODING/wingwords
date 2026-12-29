import { lora } from '@/utils/fonts/fonts';
import { Box, Typography } from '@mui/material';
import { motion } from 'framer-motion';
import React from 'react';

const MotionBox = motion(Box);

interface ReadingEmptyStateProps {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}

/** Empty state shared by the reading timeline and calendar. */
export function ReadingEmptyState({
  icon,
  title,
  subtitle,
}: Readonly<ReadingEmptyStateProps>) {
  return (
    <MotionBox
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        py: 8,
        gap: 2,
      }}
    >
      <Box
        sx={{
          width: 120,
          height: 120,
          borderRadius: '50%',
          background:
            'linear-gradient(135deg, rgba(147, 51, 234, 0.15) 0%, rgba(168, 85, 247, 0.1) 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          mb: 2,
        }}
      >
        {icon}
      </Box>
      <Typography
        sx={{
          color: '#fff',
          fontFamily: lora.style.fontFamily,
          fontSize: 24,
          fontWeight: 'bold',
          textAlign: 'center',
        }}
      >
        {title}
      </Typography>
      <Typography
        sx={{
          color: 'rgba(255, 255, 255, 0.6)',
          fontFamily: lora.style.fontFamily,
          fontSize: 16,
          textAlign: 'center',
          maxWidth: 400,
        }}
      >
        {subtitle}
      </Typography>
    </MotionBox>
  );
}
