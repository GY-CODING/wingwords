import { BIG_STEPS, BIG_ZOOM, bigMedia } from '@/utils/layout/bigScreen';

/**
 * Two columns (header and tabs on the left, the tab on the right), as on iPad
 * sideways. Only in landscape: upright screens keep the stacked layout, as on
 * the phone. Same breakpoint as the app (`DeviceLayout.twoColumnWidth`).
 */
export const PROFILE_TWO_COLUMNS =
  '@media (orientation: landscape) and (min-width: 900px)';

/** Side column: 320, and on big screens 320 × the zoom of `PROFILE_BIG_ZOOM`. */
export const PROFILE_SIDE_WIDTH = '320px';

/** Content width of the profile: 1200 on a laptop, then it grows with the screen
 *  (2560 and 3440 wide included) instead of leaving empty bands at the sides. */
export const PROFILE_MAX_WIDTH = 'min(3000px, calc(100vw - 96px))';

/** Book covers in the two-column grid grow a little; past 2200px the zoom does the rest. */
export const PROFILE_COVER_MIN = 'clamp(140px, 7.5vw, 170px)';

/** Fixed-size pieces (Hall of Fame carousel) grow on big and ultrawide screens. */
/** Shared big-screen steps (see `@/utils/layout/bigScreen`). */
export const PROFILE_BIG_ZOOM = BIG_ZOOM;

/** The two-column grid with the side column widened by the same zoom. */
export const PROFILE_BIG_COLUMNS = Object.fromEntries(
  BIG_STEPS.map(({ min, zoom }) => [
    bigMedia(min),
    { gridTemplateColumns: `${Math.round(320 * zoom)}px minmax(0, 1fr)` },
  ])
);
