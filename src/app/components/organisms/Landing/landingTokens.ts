/** The app's own colours, so the landing looks like Wingwords and nothing else. */
export const WW = {
  bg: '#0A0A0A',
  purple: '#9333ea',
  purpleDark: '#7e22ce',
  purpleLight: '#a855f7',
  lilac: '#c084fc',
  glass: 'rgba(255, 255, 255, 0.03)',
  glassStrong: 'rgba(255, 255, 255, 0.05)',
  border: 'rgba(255, 255, 255, 0.06)',
  borderHover: 'rgba(255, 255, 255, 0.10)',
  text: '#ffffff',
  textSoft: 'rgba(255, 255, 255, 0.7)',
  textMuted: 'rgba(255, 255, 255, 0.5)',
  /** Status colours, as in BookRatingStatusButtons. */
  want: '#fbbf24',
  reading: '#818cf8',
  read: '#6ee7b7',
  dnf: '#f87171',
  /** Hall of Fame tab colour. */
  fame: '#f59e0b',
} as const;

export const glassCard = {
  background: WW.glass,
  border: `1px solid ${WW.border}`,
  borderRadius: '24px',
} as const;
