import { birthStone, lora } from '@/utils/fonts/fonts';

/** Wingwords look: dark paper, one purple, Lora. Surfaces step in tone, no lines. */
export const WW = {
  bg: '#0A0A0A',
  surface: '#121015',
  surfaceHover: '#18151D',
  raised: '#1A1720',
  field: '#151319',
  ink: '#F4F1F8',
  soft: '#C9C2D3',
  mute: '#A8A1B3',
  faint: '#8D8699',
  line: '#2E2936',
  lineStrong: '#3A3344',
  track: '#221E29',
  purple: '#9333ea',
  purpleHover: '#7e22ce',
  violet: '#A855F7',
  lilac: '#C084FC',
  lavender: '#E9D5FF',
  tint: 'rgba(147,51,234,.18)',
  yellow: '#FACC15',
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

/** The classic purple glow behind every page, a step quieter than it was. */
export const WW_AURA =
  'radial-gradient(ellipse 75% 60% at 50% 30%, rgba(124,58,237,.13) 0%, rgba(124,58,237,.05) 45%, transparent 78%), radial-gradient(ellipse 45% 50% at 100% 100%, rgba(192,38,211,.06) 0%, transparent 70%)';

export const PAGE_X = 'clamp(16px, 4vw, 48px)';
export const PAGE_MAX = 1344;

export const pageSx = {
  maxWidth: PAGE_MAX,
  mx: 'auto',
  px: PAGE_X,
  boxSizing: 'border-box',
  width: '100%',
} as const;

export const cardSx = {
  background: WW.surface,
  borderRadius: '24px',
} as const;

export const hoverCardSx = {
  ...cardSx,
  transition: `background-color .25s, transform .35s ${WW.ease}`,
  '&:hover': {
    backgroundColor: WW.surfaceHover,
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
