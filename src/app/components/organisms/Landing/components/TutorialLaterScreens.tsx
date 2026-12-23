'use client';
import { useTranslation } from '@/hooks/useTranslation';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import FavoriteIcon from '@mui/icons-material/Favorite';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import { Box } from '@mui/material';
import { type MotionValue, useTransform } from 'framer-motion';
import { landingBook } from '../landingBooks';
import { WW } from '../landingTokens';
import { LandingCover } from './LandingCover';
import { font, MotionBox } from './sceneKit';

import {
  type ScreenProps,
  PICK,
  TUTORIAL_IDS,
  BookHead,
} from './TutorialScreens';

const TStar = ({ p, i }: { p: MotionValue<number>; i: number }) => {
  const at = 0.54 + i * 0.03;
  const v = useTransform(p, [at, at + 0.025], [0, 1]);
  return (
    <Box sx={{ position: 'relative', width: 44, height: 44 }}>
      <StarRoundedIcon
        sx={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          color: 'rgba(255,255,255,0.12)',
        }}
      />
      <MotionBox
        style={{ opacity: v, scale: v }}
        sx={{ position: 'absolute', inset: 0 }}
      >
        <StarRoundedIcon
          sx={{
            width: '100%',
            height: '100%',
            color: i === 4 ? 'rgba(255,255,255,0.12)' : WW.purpleLight,
            filter:
              i === 4 ? 'none' : 'drop-shadow(0 0 8px rgba(168,85,247,0.7))',
          }}
        />
      </MotionBox>
    </Box>
  );
};

export const RateScreen = ({ p, covers }: ScreenProps) => {
  const { t } = useTranslation();
  const saved = useTransform(p, [0.69, 0.72], [0, 1]);
  const savedY = useTransform(saved, [0, 1], [10, 0]);
  return (
    <Box sx={{ display: 'grid', gap: 3 }}>
      <BookHead covers={covers} />
      <Box>
        <Box sx={{ fontFamily: font, fontWeight: 700, color: '#fff', mb: 1 }}>
          {t('landing.v2.tutorial.rateLabel')}
        </Box>
        <Box sx={{ display: 'flex' }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <TStar key={i} p={p} i={i} />
          ))}
        </Box>
      </Box>
      <MotionBox
        style={{ opacity: saved, y: savedY }}
        sx={{
          alignSelf: 'start',
          justifySelf: 'start',
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          px: 1.75,
          py: 1,
          borderRadius: '14px',
          background: 'rgba(110,231,183,0.12)',
          border: '1px solid rgba(110,231,183,0.3)',
          fontFamily: font,
          fontSize: 14,
          color: '#fff',
        }}
      >
        <CheckCircleIcon sx={{ fontSize: 18, color: WW.read }} />
        {t('landing.v2.tutorial.saved')}
      </MotionBox>
    </Box>
  );
};

export const ResultScreen = ({ p, covers }: ScreenProps) => {
  const { t } = useTranslation();
  const drop = useTransform(p, [0.76, 0.84], [-90, 0]);
  const dropO = useTransform(p, [0.76, 0.8], [0, 1]);
  const row = useTransform(p, [0.83, 0.87], [0, 1]);
  const like = useTransform(p, [0.89, 0.93], [0, 1]);
  const likeScale = useTransform(like, [0, 1], [0.9, 1]);
  const shelf = TUTORIAL_IDS.filter((id) => id !== PICK.id).slice(0, 4);
  return (
    <Box sx={{ display: 'grid', gap: 2.5 }}>
      <Box
        sx={{
          fontFamily: font,
          fontWeight: 700,
          fontSize: 15,
          color: WW.lilac,
        }}
      >
        {t('landing.v2.tutorial.yourLibrary')}
      </Box>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
          gap: 1,
        }}
      >
        <MotionBox style={{ y: drop, opacity: dropO }}>
          <LandingCover book={PICK} url={covers[PICK.id]} width="100%" />
        </MotionBox>
        {shelf.map((id) => (
          <Box key={id} sx={{ opacity: 0.5 }}>
            <LandingCover
              book={landingBook(id)}
              url={covers[id]}
              width="100%"
              glow={false}
            />
          </Box>
        ))}
      </Box>
      <MotionBox
        style={{ opacity: row }}
        sx={{
          p: 1.75,
          borderRadius: '16px',
          background: 'rgba(255,255,255,0.04)',
          border: `1px solid ${WW.border}`,
          fontFamily: font,
          fontSize: 15,
          color: WW.textSoft,
        }}
      >
        <Box component="b" sx={{ color: '#fff' }}>
          {t('landing.v2.tutorial.you')}
        </Box>{' '}
        {t('landing.v2.tutorial.activity')}{' '}
        <Box component="i" sx={{ color: '#fff' }}>
          {PICK.title}
        </Box>
      </MotionBox>
      <MotionBox
        style={{ opacity: like, scale: likeScale }}
        sx={{
          justifySelf: 'start',
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          px: 1.75,
          py: 1,
          borderRadius: '14px',
          background: 'rgba(244,114,182,0.12)',
          border: '1px solid rgba(244,114,182,0.3)',
          fontFamily: font,
          fontSize: 14,
          color: '#fff',
        }}
      >
        <FavoriteIcon sx={{ color: '#f472b6', fontSize: 18 }} />
        {t('landing.v2.tutorial.friendLiked')}
      </MotionBox>
    </Box>
  );
};
