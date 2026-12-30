import { birthStone, lora } from '@/utils/fonts/fonts';

/** Wingwords look: dark paper, one purple, Lora. Surfaces step in tone, no lines. */
export const WW = {
  bg: '#0A0A0A',
  surface: '#150E20',
  surfaceHover: '#1E142E',
  raised: '#221735',
  field: '#1A1128',
  ink: '#F4F1F8',
  soft: '#D2C6E6',
  mute: '#B3A4CC',
  faint: '#9A8AB6',
  line: '#35264F',
  lineStrong: '#483467',
  track: '#2C1F45',
  purple: '#9333ea',
  purpleHover: '#7e22ce',
  violet: '#A855F7',
  lilac: '#C084FC',
  lavender: '#E9D5FF',
  tint: 'rgba(147,51,234,.18)',
  yellow: '#FACC15',
  /** Only the Hall of Fame wears it. */
  gold: '#FBBF24',
  goldSoft: '#FDE9B0',
  danger: '#F87171',
  dangerTint: 'rgba(239,68,68,.16)',
  ease: 'cubic-bezier(.16,1,.3,1)',
  serif: lora.style.fontFamily,
  script: birthStone.style.fontFamily,
} as const;

/** Each reading status keeps its colour everywhere, as in the apps. */
export const WW_STATUS: Record<string, string> = {
  WANT_TO_READ: '#FBBF24',
  READING: '#818CF8',
  READ: '#6EE7B7',
  RATE: '#6EE7B7',
  NOT_FINISHED: '#F87171',
  DNF: '#F87171',
};

/** The classic purple glow behind every page. */
export const WW_AURA =
  'radial-gradient(ellipse 75% 60% at 50% 30%, rgba(124,58,237,.2) 0%, rgba(124,58,237,.07) 45%, transparent 78%), radial-gradient(ellipse 45% 50% at 100% 100%, rgba(192,38,211,.06) 0%, transparent 70%)';

export const PAGE_X = 'clamp(16px, 4vw, 48px)';
export const PAGE_MAX = 1344;

export const pageSx = {
  maxWidth: PAGE_MAX,
  mx: 'auto',
  px: PAGE_X,
  boxSizing: 'border-box',
  width: '100%',
} as const;

/** Cards catch the purple light from above and give a little back around them. */
export const cardSx = {
  backgroundColor: WW.surface,
  backgroundImage:
    'linear-gradient(160deg, rgba(147,51,234,.22), rgba(99,102,241,.08) 50%, transparent 85%)',
  boxShadow:
    'inset 0 0 0 1px rgba(168,85,247,.24), 0 0 32px rgba(147,51,234,.12)',
  borderRadius: '24px',
} as const;

/** The light that comes on under the pointer. */
export const GLOW_ON =
  'inset 0 0 0 1px rgba(168,85,247,.38), 0 0 40px rgba(147,51,234,.22)';

export const hoverCardSx = {
  ...cardSx,
  transition: `box-shadow .25s, transform .35s ${WW.ease}`,
  '&:hover': {
    boxShadow: GLOW_ON,
    transform: 'translateY(-2px)',
  },
  '@media (prefers-reduced-motion: reduce)': {
    transition: 'none',
    '&:hover': { transform: 'none' },
  },
} as const;

export const pressSx = {
  transition: `transform .2s ${WW.ease}, background-color .2s, border-color .2s, color .2s`,
  '&:hover': { transform: 'translateY(-2px)' },
  '&:active': { transform: 'scale(.97)' },
  '&:focus-visible': { outline: `2px solid ${WW.lilac}`, outlineOffset: '2px' },
  '@media (prefers-reduced-motion: reduce)': {
    transition: 'none',
    '&:hover': { transform: 'none' },
    '&:active': { transform: 'none' },
  },
} as const;

export const displaySx = {
  fontFamily: WW.serif,
  fontWeight: 600,
  letterSpacing: '-.02em',
  lineHeight: 1.02,
  color: WW.ink,
  m: 0,
} as const;

/** The grid of covers of a library, also for the one that is loading. */
export const LIBRARY_GRID_SX = {
  listStyle: 'none',
  m: 0,
  p: 0,
  display: 'grid',
  gridTemplateColumns: {
    xs: 'repeat(2, minmax(0,1fr))',
    sm: 'repeat(auto-fill, minmax(168px, 1fr))',
    lg: 'repeat(6, minmax(0,1fr))',
  },
  gap: { xs: '32px 18px', md: '44px 28px' },
} as const;
