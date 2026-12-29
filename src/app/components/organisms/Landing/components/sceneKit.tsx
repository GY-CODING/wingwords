'use client';
import { HEADER_HEIGHT_VAR } from '@/utils/layout/bigScreen';
import { lora } from '@/utils/fonts/fonts';
import { Box } from '@mui/material';
import {
  motion,
  type MotionValue,
  useMotionValue,
  useReducedMotion,
  useScroll,
} from 'framer-motion';
import { type ReactNode, type RefObject } from 'react';
import { WW } from '../landingTokens';
import { range } from '@/utils/functions/range';

export const MotionBox = motion.create(Box);
export const font = lora.style.fontFamily;

export const display = {
  fontFamily: font,
  fontWeight: 700,
  letterSpacing: '-0.025em',
  textWrap: 'balance',
} as const;

/** The pinned stage of a scroll scene: what stays under the fixed header (and above the
 *  bottom nav on phones) while its section scrolls past. */
export const pinSx = {
  position: 'sticky',
  top: { xs: 56, md: HEADER_HEIGHT_VAR },
  height: {
    xs: 'calc(100svh - 128px)',
    md: `calc(100svh - ${HEADER_HEIGHT_VAR})`,
  },
  overflow: 'hidden',
} as const;

/** Progress of a pinned scene, 0 → 1 while its stage is stuck. With reduced motion it is
 *  held at 1, so every scene shows its finished state and nothing is scrubbed. */
export const useSceneProgress = (ref: RefObject<HTMLElement | null>) => {
  const reduce = !!useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end end'],
  });
  const still = useMotionValue(1);
  return {
    p: reduce ? still : scrollYProgress,
    reduce,
  };
};

/** Layers in one grid cell: the active one shows, the rest fade out (as on GY Accounts). */
export const Layers = ({
  active,
  items,
  center = false,
}: {
  active: number;
  items: ReactNode[];
  center?: boolean;
}) => (
  <Box
    sx={{
      display: 'grid',
      justifyItems: center ? 'center' : 'stretch',
      '& > *': { gridArea: '1 / 1' },
    }}
  >
    {range(items.length).map((i) => {
      const on = i === active;
      return (
        <Box
          key={i}
          aria-hidden={!on}
          sx={{
            opacity: on ? 1 : 0,
            transform: on
              ? 'none'
              : `translateY(${Math.sign(i - active) * 14}px)`,
            visibility: on ? 'visible' : 'hidden',
            transition: on
              ? 'opacity 0.5s ease 0.12s, transform 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.12s, visibility 0s'
              : 'opacity 0.25s ease, transform 0.3s ease, visibility 0s linear 0.3s',
          }}
        >
          {items[i]}
        </Box>
      );
    })}
  </Box>
);

/** Side padding that keeps every scene inside a centred column of about 1240px, so text
 *  and stage stay together on wide and ultrawide screens. */
export const sidePad = {
  xs: 3,
  md: 'max(64px, calc((100vw - var(--ww-col, 1240px)) / 2))',
} as const;

/** 2K screens: the scene content is drawn a little bigger and the column (`--ww-col`,
 *  set on the page) grows by the same factor. Ultrawide is not zoomed: the column stays
 *  centred at laptop size. */
const SCENE_ZOOM = 1.25;
const SCENE_ZOOM_MEDIA =
  '@media (min-width:2000px) and (max-aspect-ratio: 229/100)';
export const bigZoom = { [SCENE_ZOOM_MEDIA]: { zoom: SCENE_ZOOM } };
export const bigColumn = {
  [SCENE_ZOOM_MEDIA]: {
    '--ww-col': `${Math.round(1240 * SCENE_ZOOM)}px`,
    '--ww-z': SCENE_ZOOM,
  },
};

/** Scroll the page to a point of a pinned scene (0 → 1). */
export const jumpTo = (el: HTMLElement | null, at: number) => {
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY;
  const run = el.offsetHeight - window.innerHeight;
  window.scrollTo({ top: top + run * at, behavior: 'smooth' });
};

/** The scene's chapters, the current one in full ink, and a bar for the whole scene. With
 *  `onSelect`, each chapter is a button that jumps straight to it. */
export const SceneIndex = ({
  labels,
  active,
  p,
  onSelect,
}: {
  labels: string[];
  active: number;
  p: MotionValue<number>;
  onSelect?: (index: number) => void;
}) => (
  <Box
    sx={{
      display: 'flex',
      flexDirection: { xs: 'column', md: 'row' },
      alignItems: { xs: 'stretch', md: 'center' },
      gap: { xs: 1, md: 3 },
      width: '100%',
    }}
  >
    <Box sx={{ display: 'flex', gap: { xs: 0.5, md: 1 }, flexWrap: 'wrap' }}>
      {labels.map((l, i) => (
        <Box
          key={l}
          component={onSelect ? 'button' : 'span'}
          type={onSelect ? 'button' : undefined}
          aria-current={i === active ? 'step' : undefined}
          onClick={onSelect ? () => onSelect(i) : undefined}
          sx={{
            border: 0,
            background: 'none',
            px: { xs: 0.75, md: 1.25 },
            py: 0.5,
            borderRadius: '10px',
            cursor: onSelect ? 'pointer' : 'default',
            fontFamily: font,
            fontSize: { xs: 13, md: 15 },
            fontWeight: 700,
            color: i === active ? WW.text : 'rgba(255,255,255,0.36)',
            transition: 'color 0.4s ease, background-color 0.2s ease',
            '&:hover': onSelect
              ? { color: WW.text, backgroundColor: 'rgba(147,51,234,0.12)' }
              : {},
            '&:focus-visible': {
              outline: `2px solid ${WW.lilac}`,
              outlineOffset: 2,
            },
          }}
        >
          {l}
        </Box>
      ))}
    </Box>
    <Box
      sx={{
        flex: 1,
        minWidth: 40,
        height: 3,
        borderRadius: 2,
        background: 'rgba(255,255,255,0.1)',
        overflow: 'hidden',
      }}
    >
      <MotionBox
        style={{ scaleX: p }}
        sx={{
          height: '100%',
          transformOrigin: 'left',
          background: `linear-gradient(90deg, ${WW.purpleDark}, ${WW.lilac})`,
        }}
      />
    </Box>
  </Box>
);

/** A heading that rises out of a mask, like a title card. Room is left under the baseline
 *  so descenders (the g of Wingwords) are never cut. */
export const RisingTitle = ({
  y,
  children,
  size,
  as = 'h2',
}: {
  y: MotionValue<string> | string;
  children: ReactNode;
  size: object;
  as?: 'h1' | 'h2' | 'h3';
}) => (
  <Box
    sx={{
      clipPath: 'inset(-0.2em -100vw 0 -100vw)',
      pb: '0.24em',
      mb: '-0.16em',
      fontSize: size,
    }}
  >
    <Box
      component={motion[as]}
      style={{ y }}
      sx={{
        m: 0,
        ...display,
        fontSize: '1em',
        lineHeight: 1.02,
        color: WW.text,
      }}
    >
      {children}
    </Box>
  </Box>
);
