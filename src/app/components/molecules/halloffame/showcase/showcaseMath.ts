export interface ShowcaseItem {
  id: string;
  title: string;
  cover?: { url?: string; color?: string };
  author?: { name?: string };
  /** The profile owner's rating (0 = none). */
  rating?: number;
}

export const GOLD = '#fbbf24';
export const FALLBACK_COLOR = '#4a3414';
/** The same spring as the iOS showcase: a hair of overshoot, then still. */
export const SPRING = { type: 'spring', stiffness: 220, damping: 22 } as const;

/** Distance from the middle, the shortest way round. */
export const wrap = (d: number, n: number) => {
  if (n < 2) return 0;
  let x = ((d % n) + n) % n;
  if (x > n / 2) x -= n;
  return x;
};

export const indexAt = (p: number, n: number) =>
  n ? ((Math.round(p) % n) + n) % n : 0;
