/**
 * Big and ultrawide screens (2560×1440, 3440×1440…). Up to 1700px wide nothing
 * changes: the design is made for a laptop. Past that, page content drops its
 * fixed max-width and fills the screen, and grids add columns (auto-fill), so
 * more fits and there is less scrolling.
 *
 * On a 2K screen (≥2200px, not ultrawide) everything is also drawn a little
 * bigger with CSS `zoom`. An ultrawide is not zoomed: its content stays at
 * laptop size in a centred column (`ULTRAWIDE`).
 *
 * `zoom` scales px lengths and also vw/vh, so it goes on content blocks, never
 * on an element sized with viewport units. A `width` in % keeps its real size,
 * which is why the wide content uses a percentage.
 */

const WIDE_FROM = 1700;

export const bigMedia = (min: number) =>
  `@media (orientation: landscape) and (min-width: ${min}px)`;

/** 2K: wide enough to draw bigger, but not an ultrawide. */
export const BIG_ZOOM_VALUE = 1.25;
export const ZOOM_MEDIA =
  '@media (orientation: landscape) and (min-width: 2200px) and (max-aspect-ratio: 229/100)';

/** Ultrawide at 2K width or more. The threshold is on the viewport, which is shorter than the screen (browser bars): a 2560×1440 viewport is ~2.05:1, a 3440×1440 one ~2.75:1. */
export const ULTRAWIDE =
  '@media (min-aspect-ratio: 23/10) and (min-width: 2200px)';

/** Width of the centred column on an ultrawide screen. */
export const ULTRAWIDE_WIDTH = 2600;

/** Draws a block a little bigger on a 2K screen. */
export const BIG_ZOOM = { [ZOOM_MEDIA]: { zoom: BIG_ZOOM_VALUE } };

/**
 * For a page's main content box (the one with the max-width). On big screens it
 * fills `share` of the width; on 2K it is also drawn bigger, and on an
 * ultrawide it is a centred column. Pass `minHeightVh` if the box has a
 * `minHeight` in vh, which the zoom would inflate.
 */
export const bigPage = (share = '92%', minHeightVh?: number) => ({
  [bigMedia(WIDE_FROM)]: { maxWidth: 'none', width: share },
  [ZOOM_MEDIA]: {
    zoom: BIG_ZOOM_VALUE,
    ...(minHeightVh
      ? { minHeight: `${(minHeightVh / BIG_ZOOM_VALUE).toFixed(2)}vh` }
      : {}),
  },
  [ULTRAWIDE]: { maxWidth: ULTRAWIDE_WIDTH, mx: 'auto' },
});

/** A grid that adds columns as the screen grows, from 1700px. */
export const bigAutoGrid = (minColumn: number) => ({
  [bigMedia(WIDE_FROM)]: {
    gridTemplateColumns: `repeat(auto-fill, minmax(${minColumn}px, 1fr))`,
  },
});

/** Real height of the fixed site header on desktop (it is zoomed on 2K). */
export const HEADER_HEIGHT_VAR = 'var(--ww-header, 80px)';
export const HEADER_HEIGHT_VARS = {
  '--ww-header': '80px',
  [ZOOM_MEDIA]: { '--ww-header': `${Math.round(80 * BIG_ZOOM_VALUE)}px` },
};
