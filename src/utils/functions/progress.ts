/** Digits kept before truncating, to drop float noise (0.29 * 100 = 28.999999999999996). */
const FLOAT_NOISE_DIGITS = 6;

/** Whole percent, always truncated: 55.000000000000001 → 55, 55.9 → 55. */
export function truncatePercent(percent: number): number {
  return Math.trunc(Number(percent.toFixed(FLOAT_NOISE_DIGITS)));
}

/** Reading progress stored as a 0..1 ratio → whole percent (0.555 → 55). */
export function ratioToPercent(ratio: number): number {
  return truncatePercent(ratio * 100);
}
