/**
 * Big and ultrawide screens (2560×1440, 3440×1440…). Up to 1700px wide nothing
 * changes: the design is made for a laptop. Past that, page content drops its
 * fixed max-width and fills the screen, and from 2200px it is drawn bigger with
 * CSS `zoom`, so text and covers keep a laptop size instead of looking tiny.
 *
 * `zoom` scales px lengths and also vw/vh, so it goes on content blocks, never
 * on an element sized with viewport units. A `width` in % keeps its real size,
 * which is why the wide content uses a percentage.
 */

export const BIG_STEPS = [
  { min: 2200, zoom: 1.35 },
  { min: 3200, zoom: 1.6 },
] as const;

const WIDE_FROM = 1700;

export const bigMedia = (min: number) =>
  `@media (orientation: landscape) and (min-width: ${min}px)`;

/** Draws a block bigger on big screens. */
export const BIG_ZOOM = Object.fromEntries(
  BIG_STEPS.map(({ min, zoom }) => [bigMedia(min), { zoom }])
);

/**
 * For a page's main content box (the one with the max-width). On big screens it
 * fills `share` of the width and is drawn bigger. Narrow reading pages (a
 * changelog, a form) can keep their width and only use `BIG_ZOOM`.
 */
export const bigPage = (share = '92%', minHeightVh?: number) => ({
  [bigMedia(WIDE_FROM)]: { maxWidth: 'none', width: share },
  ...Object.fromEntries(
    BIG_STEPS.map(({ min, zoom }) => [
      bigMedia(min),
      {
        zoom,
        // A min-height in vh would grow with the zoom: undo it.
        ...(minHeightVh
          ? { minHeight: `${(minHeightVh / zoom).toFixed(2)}vh` }
          : {}),
      },
    ])
  ),
});

/** Height of the fixed site header on desktop, as it is drawn at each size. */
export const HEADER_HEIGHT_VAR = 'var(--ww-header, 80px)';
export const HEADER_HEIGHT_VARS = {
  '--ww-header': '80px',
  ...Object.fromEntries(
    BIG_STEPS.map(({ min, zoom }) => [
      bigMedia(min),
      { '--ww-header': `${Math.round(80 * zoom)}px` },
    ])
  ),
};
