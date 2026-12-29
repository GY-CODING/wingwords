'use client';

import { lora } from '@/utils/fonts/fonts';
import SearchIcon from '@mui/icons-material/Search';
import { Box, InputAdornment, TextField } from '@mui/material';
import { motion } from 'framer-motion';
import React from 'react';

const MotionBox = motion(Box);

interface CommunityTabLayoutProps {
  placeholder: string;
  search: string;
  onSearchChange: (value: string) => void;
  children: React.ReactNode;
}

/** Search field on top of the list, shared by the Friends and Discover tabs. */
export function CommunityTabLayout({
  placeholder,
  search,
  onSearchChange,
  children,
}: Readonly<CommunityTabLayoutProps>) {
  return (
    <MotionBox
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2,
        width: '100%',
      }}
    >
      <TextField
        placeholder={placeholder}
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        variant="outlined"
        sx={{
          mb: '8px',
          width: ['90%', '70%', '60%'],
          maxWidth: '600px',
          backgroundColor: 'rgba(255, 255, 255, 0.03)',
          backdropFilter: 'blur(10px)',
          borderRadius: '16px',
          fontFamily: lora.style.fontFamily,
          '& .MuiOutlinedInput-root': {
            minHeight: '56px',
            '& fieldset': {
              borderColor: 'rgba(255, 255, 255, 0.08)',
              borderRadius: '16px',
              borderWidth: '1px',
            },
            '&:hover fieldset': {
              borderColor: 'rgba(255, 255, 255, 0.15)',
            },
            '&.Mui-focused fieldset': {
              borderColor: 'rgba(147, 51, 234, 0.5)',
              borderWidth: '1px',
            },
          },
          '& .MuiInputBase-input': {
            color: 'white',
            fontFamily: lora.style.fontFamily,
            fontSize: '18px',
          },
        }}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon
                  sx={{
                    color: 'rgba(255, 255, 255, 0.6)',
                  }}
                />
              </InputAdornment>
            ),
          },
        }}
      />

      {children}
    </MotionBox>
  );
}
