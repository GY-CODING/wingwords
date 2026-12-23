'use client';
import { useTranslation } from '@/hooks/useTranslation';
import FavoriteIcon from '@mui/icons-material/Favorite';
import { Box } from '@mui/material';
import { motion, type MotionValue, useTransform } from 'framer-motion';
import { landingBook } from '../landingBooks';
import { WW } from '../landingTokens';
import { LandingCover } from './LandingCover';
import { FameCover, LifeStar } from './BookLifeParts';
import { font, Layers, MotionBox } from './sceneKit';

export const LIFE_BOOK = landingBook('369692');
export const FAME_IDS = ['386446', '139773', '379217', '427578'];
const FAME_AT = [-2, -1, 1, 2];
const COVER_W = { xs: 'min(36vw, 190px)', md: 'clamp(170px, 17vw, 260px)' };
const CHIPS = [
  { key: 'want', color: WW.want },
  { key: 'reading', color: WW.reading },
  { key: 'read', color: WW.read },
  { key: 'fame', color: WW.fame },
];

/** One book living through the app, scrubbed by the scroll: it is saved, read page by page,
 *  rated star by star and finally joins four others in the Hall of Fame. */
export const BookLifeStage = ({
  p,
  beat,
  covers,
}: {
  p: MotionValue<number>;
  beat: number;
  covers: Record<string, string>;
}) => {
  const { t } = useTranslation();
  const scale = useTransform(p, [0, 0.14, 0.74, 0.87], [0.8, 1, 1, 1.04]);
  const rotateY = useTransform(p, [0, 0.14, 0.5, 0.74], [-32, -12, 12, 0]);
  const pages = useTransform(p, [0.27, 0.5], [0, 643]);
  const pagesText = useTransform(pages, (v) => String(Math.round(v)));
  const numberOpacity = useTransform(p, [0.22, 0.28, 0.5, 0.56], [0, 1, 1, 0]);
  const bar = useTransform(p, [0.27, 0.5], [0, 1]);
  const bubble = useTransform(p, [0.58, 0.64, 0.73, 0.77], [0, 1, 1, 0]);
  const bubbleX = useTransform(p, [0.58, 0.66], [24, 0]);
  const likes = useTransform(p, [0.6, 0.74], [0, 12]);
  const likesText = useTransform(likes, (v) => String(Math.round(v)));
  const amber = useTransform(p, [0.74, 0.84], [0, 1]);
  const quote = useTransform(p, [0.86, 0.93], [0, 1]);

  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* A cone of light from above; it warms to amber when the book reaches the Hall of Fame. */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          top: '-10%',
          bottom: '5%',
          left: '50%',
          width: { xs: '90%', md: '64%' },
          transform: 'translateX(-50%)',
          clipPath: 'polygon(38% 0, 62% 0, 100% 100%, 0 100%)',
          background:
            'linear-gradient(180deg, rgba(168,85,247,0.24), rgba(168,85,247,0) 78%)',
        }}
      />
      <MotionBox
        aria-hidden
        style={{ opacity: amber }}
        sx={{
          position: 'absolute',
          top: '-10%',
          bottom: '5%',
          left: '50%',
          width: { xs: '100%', md: '80%' },
          transform: 'translateX(-50%)',
          clipPath: 'polygon(36% 0, 64% 0, 100% 100%, 0 100%)',
          background:
            'linear-gradient(180deg, rgba(245,158,11,0.22), rgba(245,158,11,0) 75%)',
        }}
      />
      <Box
        component={motion.div}
        aria-hidden
        style={{ opacity: numberOpacity }}
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -58%)',
          fontFamily: font,
          fontWeight: 700,
          fontSize: { xs: '38vw', md: 'clamp(200px, 24vw, 380px)' },
          lineHeight: 1,
          letterSpacing: '-0.05em',
          color: 'rgba(255,255,255,0.06)',
          whiteSpace: 'nowrap',
        }}
      >
        <motion.span>{pagesText}</motion.span>
      </Box>

      <Box sx={{ position: 'relative', mb: { xs: 1.5, md: 2.5 }, height: 34 }}>
        <Layers
          center
          active={beat}
          items={CHIPS.map((c) => (
            <Box
              key={c.key}
              sx={{
                px: 1.75,
                py: 0.6,
                borderRadius: '999px',
                fontFamily: font,
                fontWeight: 700,
                fontSize: 14,
                color: c.color,
                background: `${c.color}1f`,
                border: `1px solid ${c.color}66`,
                whiteSpace: 'nowrap',
              }}
            >
              {t(`landing.v2.status.${c.key}`)}
            </Box>
          ))}
        />
      </Box>

      <Box sx={{ position: 'relative', width: COVER_W, perspective: '1400px' }}>
        {FAME_IDS.map((id, i) => (
          <FameCover key={id} p={p} k={FAME_AT[i]} id={id} url={covers[id]} />
        ))}
        <MotionBox
          style={{ scale, rotateY }}
          sx={{ position: 'relative', zIndex: 3 }}
        >
          <LandingCover
            book={LIFE_BOOK}
            url={covers[LIFE_BOOK.id]}
            width="100%"
          />
        </MotionBox>
        <MotionBox
          style={{ opacity: bubble, x: bubbleX }}
          sx={{
            display: { xs: 'none', md: 'block' },
            position: 'absolute',
            zIndex: 4,
            left: '90%',
            top: '12%',
            width: 260,
            p: 2,
            borderRadius: '18px 18px 18px 6px',
            background: 'rgba(20,12,32,0.92)',
            border: '1px solid rgba(168,85,247,0.3)',
            boxShadow: '0 20px 50px -20px rgba(147,51,234,0.7)',
          }}
        >
          <Box
            sx={{
              fontFamily: font,
              fontSize: 15,
              lineHeight: 1.5,
              color: WW.text,
            }}
          >
            {t('landing.v2.life.review')}
          </Box>
          <Box
            sx={{
              mt: 1.25,
              display: 'flex',
              alignItems: 'center',
              gap: 0.75,
              fontFamily: font,
              fontSize: 14,
              color: '#f472b6',
            }}
          >
            <FavoriteIcon sx={{ fontSize: 18 }} />
            <motion.span>{likesText}</motion.span>
            <Box component="span" sx={{ color: WW.textMuted }}>
              {t('landing.v2.life.likes')}
            </Box>
          </Box>
        </MotionBox>
      </Box>

      <Box
        sx={{
          position: 'relative',
          zIndex: 3,
          width: COVER_W,
          mt: { xs: 2, md: 3 },
        }}
      >
        <Box
          sx={{
            height: 5,
            borderRadius: 3,
            background: 'rgba(255,255,255,0.1)',
            overflow: 'hidden',
          }}
        >
          <MotionBox
            style={{ scaleX: bar }}
            sx={{
              height: '100%',
              transformOrigin: 'left',
              background: `linear-gradient(90deg, ${WW.purpleDark}, ${WW.lilac})`,
            }}
          />
        </Box>
        <Box
          sx={{
            mt: { xs: 1.5, md: 2 },
            display: 'flex',
            justifyContent: 'center',
            gap: 0.25,
          }}
        >
          {[0, 1, 2, 3, 4].map((i) => (
            <LifeStar key={i} p={p} i={i} />
          ))}
        </Box>
      </Box>
      <Box
        component={motion.p}
        style={{ opacity: quote }}
        sx={{
          position: 'relative',
          zIndex: 3,
          m: 0,
          mt: { xs: 1.5, md: 2.5 },
          fontFamily: font,
          fontStyle: 'italic',
          fontSize: { xs: 15, md: 18 },
          color: '#fcd34d',
          textAlign: 'center',
        }}
      >
        {t('landing.v2.life.quote')}
      </Box>
    </Box>
  );
};
