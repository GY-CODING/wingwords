'use client';
import { useTranslation } from '@/hooks/useTranslation';
import { lora } from '@/utils/fonts/fonts';
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { Box, Typography } from '@mui/material';
import { motion } from 'framer-motion';

export const SIGN_IN_HREF = '/auth/login';

interface LandingSignInProps {
  /** Wordmark size: bigger on the wide layout. */
  size: 'md' | 'lg';
}

/** Logo, wordmark, tagline and the sign-in button, as on the iOS login. */
export const LandingSignIn = ({ size }: LandingSignInProps) => {
  const { t } = useTranslation();
  const lg = size === 'lg';

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
        gap: 2.5,
      }}
    >
      <Box
        component="img"
        src="/gy-logo.png"
        alt=""
        sx={{
          width: lg ? 92 : 76,
          height: lg ? 92 : 76,
        }}
      />
      {/* The wordmark rises out of a mask. The mask and the line leave room under the
          baseline, or a tight line cuts the g in half. */}
      <Box
        component={motion.div}
        initial="hidden"
        whileInView="shown"
        viewport={{ once: true }}
        sx={{
          clipPath: 'inset(-0.3em -100vw 0 -100vw)',
          pb: '0.3em',
          mb: '-0.3em',
        }}
      >
        <Box
          component={lg ? motion.h1 : motion.p}
          variants={{ hidden: { y: '115%' }, shown: { y: '0%' } }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
          sx={{
            m: 0,
            fontFamily: lora.style.fontFamily,
            fontWeight: 700,
            fontSize: lg
              ? { xs: 46, sm: 54, md: 52, lg: 60 }
              : { xs: 46, sm: 54 },
            letterSpacing: '-0.5px',
            lineHeight: 1.25,
            pb: '0.06em',
            color: '#F4F0FA',
          }}
        >
          WingWords
        </Box>
      </Box>
      <Typography
        sx={{
          fontFamily: lora.style.fontFamily,
          fontSize: { xs: 16, md: 17 },
          color: 'rgba(255,255,255,0.72)',
          lineHeight: 1.6,
          maxWidth: 360,
        }}
      >
        {t('landing.v2.hero.tagline')}
      </Typography>

      <Box
        component="a"
        href={SIGN_IN_HREF}
        sx={{
          position: 'relative',
          overflow: 'hidden',
          mt: 0.5,
          width: '100%',
          maxWidth: 340,
          height: 54,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 1.25,
          borderRadius: '14px',
          textDecoration: 'none',
          color: '#fff',
          fontFamily: lora.style.fontFamily,
          fontWeight: 700,
          fontSize: 17,
          background: '#9333EA',
          transition: 'transform 0.16s ease-out, background-color 0.2s',
          '&:hover': { background: '#7E22CE' },
          '&:active': { transform: 'scale(0.97)' },
          '&:focus-visible': { outline: '2px solid #c084fc', outlineOffset: 3 },
        }}
      >
        <AccountCircleOutlinedIcon sx={{ fontSize: 22 }} />
        {t('landing.v2.hero.signIn')}
      </Box>

      <Typography
        sx={{
          fontFamily: lora.style.fontFamily,
          fontSize: 13,
          color: 'rgba(255,255,255,0.5)',
        }}
      >
        {t('landing.v2.hero.noAccount')}
      </Typography>

      {lg && (
        <Box
          component="a"
          href="#how-it-works"
          sx={{
            mt: 1,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.5,
            color: '#c084fc',
            fontFamily: lora.style.fontFamily,
            fontSize: 14,
            textDecoration: 'none',
            borderRadius: '10px',
            px: 1.5,
            py: 0.75,
            transition: 'background-color 0.2s',
            '&:hover': { backgroundColor: 'rgba(147, 51, 234, 0.12)' },
          }}
        >
          {t('landing.v2.hero.discover')}
          <KeyboardArrowDownIcon sx={{ fontSize: 18 }} />
        </Box>
      )}
      <Typography
        sx={{
          fontFamily: lora.style.fontFamily,
          fontSize: 12,
          letterSpacing: '1px',
          color: 'rgba(255,255,255,0.32)',
        }}
      >
        GYCODING · {new Date().getFullYear()}
      </Typography>
    </Box>
  );
};
