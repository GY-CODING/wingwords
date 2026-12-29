'use client';
import { useBookCovers } from '@/hooks/books/useBookCovers';
import { useTranslation } from '@/hooks/useTranslation';
import { Box } from '@mui/material';
import {
  motion,
  type MotionValue,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import { type ComponentType, useEffect, useRef, useState } from 'react';
import { WW } from '../landingTokens';
import { AppStoreBadge } from './AppStoreBadge';
import { FriendsVisual, ListsVisual } from './ReelFriendsLists';
import { DevicesVisual, StatsVisual } from './ReelStatsDevices';
import { REEL_IDS } from './reelShared';
import {
  font,
  MotionBox,
  pinSx,
  RisingTitle,
  SceneIndex,
  useSceneProgress,
  jumpTo,
  sidePad,
  bigZoom,
} from './sceneKit';

type Visual = ComponentType<{
  enter: MotionValue<number>;
  covers: Record<string, string>;
}>;
// Where each scene sits centred, as a share of the reel's scroll.
const STOPS = [0.05, 0.35, 0.65, 0.95];
const SCENES: { id: string; Visual: Visual }[] = [
  { id: 'friends', Visual: FriendsVisual },
  { id: 'lists', Visual: ListsVisual },
  { id: 'stats', Visual: StatsVisual },
  { id: 'devices', Visual: DevicesVisual },
];

/** Wide screens with a mouse and motion allowed: the reel. Elsewhere, scenes stack. */
const useReel = (reduce: boolean) => {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = globalThis.matchMedia('(min-width: 900px) and (pointer: fine)');
    const update = () => setWide(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);
  return wide && !reduce;
};

interface SceneProps {
  id: string;
  Visual: Visual;
  covers: Record<string, string>;
  /** In the reel: where the scene is, -1 (to the right) → 0 (centred) → 1 (gone left). */
  local?: MotionValue<number>;
}

const Scene = ({ id, Visual, covers, local }: SceneProps) => {
  const { t } = useTranslation();
  const ref = useRef<HTMLElement>(null);
  // Stacked: the scene plays as it scrolls up to the middle of the screen.
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'center center'],
  });
  const own = useTransform(scrollYProgress, (v) => v - 1);
  const reduce = useReducedMotion();
  const centred = useMotionValue(0);
  const at = local ?? (reduce ? centred : own);
  const enter = useTransform(at, [-1, 0], [0, 1]);
  const titleY = useTransform(at, [-0.75, -0.05], ['120%', '0%']);
  const textOpacity = useTransform(at, [-0.6, -0.1, 0.4, 0.7], [0, 1, 1, 0]);
  const textX = useTransform(at, [-1, 0, 1], ['-8vw', '0vw', '-6vw']);
  const artX = useTransform(at, [-1, 0, 1], ['34vw', '0vw', '-24vw']);
  const artScale = useTransform(at, [-1, 0, 1], [0.86, 1, 0.92]);
  const reel = !!local;

  return (
    <Box
      component="article"
      ref={ref}
      sx={{
        position: 'relative',
        flex: reel ? '0 0 100vw' : 'none',
        height: reel ? '100%' : 'auto',
        px: sidePad,
        py: reel ? 0 : 9,
        display: 'grid',
        // Text and art sit together in the middle, not pushed to the edges.
        gridTemplateColumns: {
          xs: '1fr',
          md: 'minmax(0, calc(470px * var(--ww-z, 1))) minmax(0, calc(560px * var(--ww-z, 1)))',
        },
        justifyContent: 'center',
        alignItems: 'center',
        gap: { xs: 5, md: 'clamp(48px, 7vw, 140px)' },
      }}
    >
      <Box
        component={motion.div}
        style={
          reel ? { x: textX, opacity: textOpacity } : { opacity: textOpacity }
        }
        sx={bigZoom}
      >
        <RisingTitle
          y={titleY}
          size={{ xs: 38, md: 'clamp(46px, 4.6vw, 76px)' }}
          as="h3"
        >
          {t(`landing.v2.reel.${id}.title`)}
        </RisingTitle>
        <Box
          component="p"
          sx={{
            m: 0,
            mt: 2.5,
            maxWidth: 430,
            fontFamily: font,
            fontSize: { xs: 17, md: 21 },
            lineHeight: 1.55,
            color: WW.textSoft,
          }}
        >
          {t(`landing.v2.reel.${id}.text`)}
        </Box>
        {id === 'devices' && <AppStoreBadge />}
      </Box>
      <MotionBox
        style={reel ? { x: artX, scale: artScale } : undefined}
        sx={{ display: 'flex', justifyContent: 'center', ...bigZoom }}
      >
        <Visual enter={enter} covers={covers} />
      </MotionBox>
    </Box>
  );
};

const ReelScene = ({
  index,
  p,
  ...rest
}: Omit<SceneProps, 'local'> & { index: number; p: MotionValue<number> }) => {
  const local = useTransform(p, (v) => v - index);
  return <Scene {...rest} local={local} />;
};

/** Everything else in the app: a showreel pinned on wide screens, scenes stacked elsewhere. */
export const FeatureReel = () => {
  const { t } = useTranslation();
  const ref = useRef<HTMLElement>(null);
  const covers = useBookCovers(REEL_IDS);
  const { p, reduce } = useSceneProgress(ref);
  const reel = useReel(reduce);
  const n = SCENES.length;
  // Each scene holds centred for a while before the next slides in.
  const pos = useTransform(
    p,
    [0, 0.12, 0.3, 0.4, 0.6, 0.7, 0.88, 1],
    [0, 0, 1, 1, 2, 2, 3, 3]
  );
  const x = useTransform(pos, (v) => `${-v * 100}vw`);
  const [active, setActive] = useState(0);
  useMotionValueEvent(pos, 'change', (v) => setActive(Math.round(v)));
  const labels = SCENES.map((s) => t(`landing.v2.reel.${s.id}.name`));

  if (!reel) {
    return (
      <Box
        component="section"
        ref={ref}
        aria-label={t('landing.v2.reel.label')}
      >
        {SCENES.map((s) => (
          <Scene key={s.id} id={s.id} Visual={s.Visual} covers={covers} />
        ))}
      </Box>
    );
  }
  return (
    <Box
      component="section"
      ref={ref}
      aria-label={t('landing.v2.reel.label')}
      sx={{ height: `${n * 100 + 40}svh` }}
    >
      <Box sx={pinSx}>
        <MotionBox
          style={{ x }}
          sx={{
            display: 'flex',
            width: `${n * 100}vw`,
            height: '100%',
            willChange: 'transform',
          }}
        >
          {SCENES.map((s, i) => (
            <ReelScene
              key={s.id}
              id={s.id}
              Visual={s.Visual}
              covers={covers}
              index={i}
              p={pos}
            />
          ))}
        </MotionBox>
        <Box
          sx={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 32,
            px: sidePad,
            '& > *': bigZoom,
          }}
        >
          <SceneIndex
            labels={labels}
            active={active}
            p={p}
            onSelect={(i) => jumpTo(ref.current, STOPS[i])}
          />
        </Box>
      </Box>
    </Box>
  );
};
