import { lora } from '@/utils/fonts/fonts';
import { Box, Typography } from '@mui/material';
import { motion } from 'framer-motion';
import React from 'react';

const MotionBox = motion(Box);

interface PageHeroProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  /** The title is shorter on some pages, so it can grow more on phones. */
  titleSize: Record<'xs' | 'sm' | 'md' | 'lg', string>;
}

/** Eyebrow pill, gradient title and subtitle at the top of Library and Community. */
export function PageHero({
  eyebrow,
  title,
  subtitle,
  titleSize,
}: Readonly<PageHeroProps>) {
  return (
    <>
      <MotionBox
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        sx={{
          px: 2,
          py: 0.5,
          borderRadius: '100px',
          border: '1px solid rgba(147,51,234,0.3)',
          background: 'rgba(147,51,234,0.08)',
          backdropFilter: 'blur(8px)',
        }}
      >
        <Typography
          sx={{
            fontFamily: lora.style.fontFamily,
            fontSize: { xs: '0.7rem', sm: '0.75rem' },
            color: '#c084fc',
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
          }}
        >
          {eyebrow}
        </Typography>
      </MotionBox>

      <MotionBox
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        sx={{ textAlign: 'center', px: 2 }}
      >
        <Typography
          component="h1"
          sx={{
            fontFamily: lora.style.fontFamily,
            fontSize: titleSize,
            lineHeight: 1,
            fontWeight: 700,
            background:
              'linear-gradient(135deg, #ffffff 20%, #c084fc 60%, #818cf8 100%)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.02em',
            paddingBottom: 2,
          }}
        >
          {title}
        </Typography>
        <Typography
          sx={{
            fontFamily: lora.style.fontFamily,
            fontSize: { xs: '0.9rem', sm: '1rem', md: '1.1rem' },
            color: 'rgba(255,255,255,0.4)',
            mt: { xs: 0.5, md: 1 },
            letterSpacing: '0.02em',
          }}
        >
          {subtitle}
        </Typography>
      </MotionBox>
    </>
  );
}
