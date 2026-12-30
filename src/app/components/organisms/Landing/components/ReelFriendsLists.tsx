'use client';
import { useTranslation } from '@/hooks/useTranslation';
import FavoriteIcon from '@mui/icons-material/Favorite';
import IosShareIcon from '@mui/icons-material/IosShare';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import PublicIcon from '@mui/icons-material/Public';
import { Box } from '@mui/material';
import { useTransform } from 'framer-motion';
import { landingBook } from '../landingBooks';
import { WW } from '../landingTokens';
import { LandingCover } from './LandingCover';
import { font, MotionBox } from './sceneKit';

import { type VisualProps, panel } from './reelShared';
import { range } from '@/utils/functions/range';

const FEED = [
  { who: 'Andrea', book: '428290', verb: 'finished', likes: 3 },
  { who: 'Dani', book: '427578', verb: 'rated', likes: 5 },
  { who: 'Rober', book: '714600', verb: 'started', likes: 1 },
];

const FeedCard = ({ enter, i, covers }: VisualProps & { i: number }) => {
  const { t } = useTranslation();
  const f = FEED[i];
  const book = landingBook(f.book);
  const y = useTransform(enter, [i * 0.12, 0.55 + i * 0.12], [140, 0]);
  const opacity = useTransform(enter, [i * 0.12, 0.4 + i * 0.12], [0, 1]);
  const heart = useTransform(enter, [0.86, 1], [0, 1]);
  return (
    <MotionBox
      style={{ y, opacity }}
      sx={{
        ...panel,
        borderRadius: '18px',
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        p: { xs: 1.5, md: 2 },
      }}
    >
      <Box
        sx={{
          width: 42,
          height: 42,
          borderRadius: '50%',
          flex: 'none',
          display: 'grid',
          placeItems: 'center',
          fontFamily: font,
          fontWeight: 700,
          color: '#fff',
          background: `linear-gradient(135deg, ${WW.purpleLight}, ${WW.purpleDark})`,
        }}
      >
        {f.who[0]}
      </Box>
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          fontFamily: font,
          fontSize: { xs: 14, md: 16 },
          color: WW.textSoft,
          lineHeight: 1.4,
        }}
      >
        <Box component="b" sx={{ color: '#fff' }}>
          {f.who}
        </Box>{' '}
        {t(`landing.v2.reel.friends.${f.verb}`)}{' '}
        <Box component="i" sx={{ color: '#fff' }}>
          {book.title}
        </Box>
      </Box>
      <LandingCover book={book} url={covers[book.id]} width={40} glow={false} />
      <Box
        sx={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          gap: 0.5,
          fontFamily: font,
          fontSize: 14,
          color: i === 1 ? '#C084FC' : WW.textMuted,
        }}
      >
        <FavoriteIcon sx={{ fontSize: 18, opacity: 0.25 }} />
        {i === 1 && (
          <MotionBox
            style={{ scale: heart, opacity: heart }}
            sx={{ position: 'absolute', left: 0, display: 'flex' }}
          >
            <FavoriteIcon sx={{ fontSize: 18 }} />
          </MotionBox>
        )}
        {f.likes}
      </Box>
    </MotionBox>
  );
};

export const FriendsVisual = (props: VisualProps) => (
  <Box sx={{ width: '100%', maxWidth: 520, display: 'grid', gap: 1.5 }}>
    {range(FEED.length).map((i) => (
      <FeedCard key={i} {...props} i={i} />
    ))}
  </Box>
);

const FAN = ['369692', '386446', '77104', '139773', '748391'];
const FanCover = ({ enter, i, covers }: VisualProps & { i: number }) => {
  const k = i - 2;
  const rotate = useTransform(enter, [0, 1], [0, k * 9]);
  const x = useTransform(enter, [0, 1], ['0%', `${k * 62}%`]);
  const y = useTransform(enter, [0, 1], ['0%', `${Math.abs(k) * 7}%`]);
  return (
    <MotionBox
      style={{ rotate, x, y }}
      sx={{
        position: 'absolute',
        inset: 0,
        zIndex: 3 - Math.abs(k),
        transformOrigin: '50% 120%',
      }}
    >
      <LandingCover
        book={landingBook(FAN[i])}
        url={covers[FAN[i]]}
        width="100%"
      />
    </MotionBox>
  );
};

const LISTS = [
  { key: 'epic', public: true },
  { key: 'classics', public: true },
  { key: 'guilty', public: false },
];

export const ListsVisual = (props: VisualProps) => {
  const { t } = useTranslation();
  const rows = useTransform(props.enter, [0.6, 1], [0, 1]);
  return (
    <Box
      sx={{
        width: '100%',
        maxWidth: 520,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: { xs: 7, md: 9 },
      }}
    >
      <Box
        sx={{
          position: 'relative',
          width: { xs: 96, md: 132 },
          aspectRatio: '2 / 3',
          mt: 2,
        }}
      >
        {range(FAN.length).map((i) => (
          <FanCover key={i} {...props} i={i} />
        ))}
      </Box>
      <MotionBox
        style={{ opacity: rows }}
        sx={{ width: '100%', display: 'grid', gap: 1 }}
      >
        {LISTS.map((l) => (
          <Box
            key={l.key}
            sx={{
              ...panel,
              borderRadius: '14px',
              px: 2,
              py: 1.25,
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              fontFamily: font,
              fontSize: 15,
              color: '#fff',
            }}
          >
            <Box sx={{ flex: 1 }}>{t(`landing.v2.reel.lists.${l.key}`)}</Box>
            {l.public ? (
              <PublicIcon sx={{ fontSize: 17, color: WW.read }} />
            ) : (
              <LockOutlinedIcon sx={{ fontSize: 17, color: WW.textMuted }} />
            )}
            <IosShareIcon
              sx={{
                fontSize: 17,
                color: l.public ? WW.lilac : 'rgba(255,255,255,0.18)',
              }}
            />
          </Box>
        ))}
      </MotionBox>
    </Box>
  );
};
