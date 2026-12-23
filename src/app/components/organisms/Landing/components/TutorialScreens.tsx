'use client';
import { useTranslation } from '@/hooks/useTranslation';
import SearchIcon from '@mui/icons-material/Search';
import { Box } from '@mui/material';
import { type MotionValue, useMotionValueEvent } from 'framer-motion';
import { useState } from 'react';
import { landingBook } from '../landingBooks';
import { WW } from '../landingTokens';
import { LandingCover } from './LandingCover';
import { font } from './sceneKit';

export type Covers = Record<string, string>;
export interface ScreenProps {
  p: MotionValue<number>;
  covers: Covers;
}
export const TUTORIAL_IDS = [
  '312460',
  '427578',
  '379217',
  '428018',
  '714600',
  '379760',
];
export const PICK = landingBook('427578');
const QUERY = PICK.title;
export const STATUSES = [
  { key: 'want', color: WW.want },
  { key: 'reading', color: WW.reading },
  { key: 'read', color: WW.read },
  { key: 'dnf', color: WW.dnf },
];

/** State that follows the scroll, for the things that switch rather than glide. */
export const useScrollValue = <T,>(
  p: MotionValue<number>,
  map: (v: number) => T
) => {
  const [value, setValue] = useState(() => map(p.get()));
  useMotionValueEvent(p, 'change', (v) => setValue(map(v)));
  return value;
};

export const SearchScreen = ({ p, covers }: ScreenProps) => {
  const { t } = useTranslation();
  const typed = useScrollValue(p, (v) =>
    Math.round(Math.min(1, Math.max(0, (v - 0.03) / 0.14)) * QUERY.length)
  );
  const done = typed === QUERY.length;
  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          px: 2,
          height: 50,
          borderRadius: '14px',
          background: 'rgba(255,255,255,0.05)',
          border: `1px solid ${typed ? WW.purpleLight : WW.borderHover}`,
          boxShadow: typed ? '0 0 0 3px rgba(147,51,234,0.2)' : 'none',
          transition: 'border-color 0.2s, box-shadow 0.2s',
        }}
      >
        <SearchIcon sx={{ color: WW.textMuted }} />
        <Box
          sx={{
            fontFamily: font,
            fontSize: 16,
            color: typed ? '#fff' : WW.textMuted,
          }}
        >
          {typed
            ? QUERY.slice(0, typed)
            : t('landing.v2.tutorial.searchPlaceholder')}
          <Box
            component="span"
            sx={{
              display: done ? 'none' : 'inline-block',
              width: 2,
              height: 18,
              ml: 0.25,
              verticalAlign: 'text-bottom',
              background: WW.lilac,
            }}
          />
        </Box>
      </Box>
      <Box
        sx={{
          mt: 2.5,
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(3, minmax(0, 1fr))',
            sm: 'repeat(6, minmax(0, 1fr))',
          },
          gap: 1.5,
        }}
      >
        {TUTORIAL_IDS.map((id) => {
          const hit = id === PICK.id;
          return (
            <Box
              key={id}
              sx={{
                p: 0.75,
                borderRadius: '14px',
                border: `1px solid ${done && hit ? WW.purpleLight : 'transparent'}`,
                background:
                  done && hit ? 'rgba(147,51,234,0.14)' : 'transparent',
                opacity: done && !hit ? 0.22 : 1,
                transform: done && hit ? 'scale(1.04)' : 'none',
                transition:
                  'opacity 0.35s, transform 0.35s cubic-bezier(0.16,1,0.3,1), background-color 0.3s, border-color 0.3s',
              }}
            >
              <LandingCover
                book={landingBook(id)}
                url={covers[id]}
                width="100%"
                glow={done && hit}
              />
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};

export const BookHead = ({ covers }: { covers: Covers }) => (
  <Box sx={{ display: 'flex', gap: 2.5, alignItems: 'center' }}>
    <LandingCover book={PICK} url={covers[PICK.id]} width={110} />
    <Box>
      <Box
        sx={{
          fontFamily: font,
          fontWeight: 700,
          fontSize: { xs: 20, md: 24 },
          color: '#fff',
        }}
      >
        {PICK.title}
      </Box>
      <Box sx={{ fontFamily: font, fontSize: 15, color: WW.textMuted }}>
        {PICK.author}
      </Box>
    </Box>
  </Box>
);

export const StatusScreen = ({ p, covers }: ScreenProps) => {
  const { t } = useTranslation();
  const chosen = useScrollValue(p, (v) => v > 0.37);
  return (
    <Box sx={{ display: 'grid', gap: 3 }}>
      <BookHead covers={covers} />
      <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
        {STATUSES.map((s) => {
          const on = chosen && s.key === 'read';
          return (
            <Box
              key={s.key}
              sx={{
                height: 48,
                borderRadius: '14px',
                display: 'grid',
                placeItems: 'center',
                fontFamily: font,
                fontWeight: 700,
                fontSize: 15,
                color: on ? '#0A0A0A' : s.color,
                background: on ? s.color : `${s.color}14`,
                border: `1px solid ${s.color}${on ? '' : '44'}`,
                transform: on ? 'scale(1.03)' : 'none',
                transition:
                  'background-color 0.25s, color 0.25s, transform 0.3s cubic-bezier(0.16,1,0.3,1)',
              }}
            >
              {t(`landing.v2.status.${s.key}`)}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
};
