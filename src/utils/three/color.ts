const HEX = /^#?([0-9a-f]{6})$/i;

export function parseHex(
  hex: string | undefined,
  fallback = '#4a1d5e'
): string {
  const match = HEX.exec(hex ?? '');
  return `#${(match ? match[1] : fallback.slice(1)).toLowerCase()}`;
}

function channels(hex: string): [number, number, number] {
  const n = Number.parseInt(parseHex(hex).slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function luminance(hex: string): number {
  const [r, g, b] = channels(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function inkFor(hex: string): string {
  return luminance(hex) > 0.35 ? '#1a1320' : '#ffffff';
}

export function shade(hex: string, amount: number): string {
  const out = channels(hex).map((c) =>
    Math.round(Math.min(255, Math.max(0, c + c * amount)))
  );
  return `#${out.map((c) => c.toString(16).padStart(2, '0')).join('')}`;
}

/** Hue in degrees, saturation and lightness 0..1. Not for greys: they have no hue. */
function toHsl(r: number, g: number, b: number): [number, number, number] {
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  const chroma = max - min;
  const l = (max + min) / 2;
  const s = chroma / (1 - Math.abs(2 * l - 1));
  const [x, y, z] = [r / 255, g / 255, b / 255];
  let h = 4 + (x - y) / chroma;
  if (max === x) h = ((y - z) / chroma + 6) % 6;
  else if (max === y) h = 2 + (z - x) / chroma;
  return [h * 60, s, l];
}

export function hslHex(h: number, s: number, l: number): string {
  const part = (n: number) => {
    const k = (n + h / 30) % 12;
    const c =
      l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(c * 255)
      .toString(16)
      .padStart(2, '0');
  };
  return `#${part(0)}${part(8)}${part(4)}`;
}

const HUES = 18;
/** Less than this between channels reads as grey. */
const MIN_CHROMA = 0.16;
/** Bindings for covers in black and white: a real shelf is never all grey. */
const CLOTHS = [
  [262, 0.55, 0.38],
  [222, 0.6, 0.36],
  [172, 0.6, 0.27],
  [345, 0.62, 0.36],
  [16, 0.68, 0.42],
  [292, 0.5, 0.36],
  [38, 0.72, 0.45],
  [200, 0.65, 0.34],
] as const;

export interface CoverPalette {
  main: string;
  accent: string;
}

/**
 * The two colours a cover is remembered by. They are picked by hue and never
 * averaged across hues: a red and green cover would come out brown.
 * `seed` (0..1) chooses a binding when the cover has no colour of its own.
 */
export function coverPalette(data: ArrayLike<number>, seed = 0): CoverPalette {
  const bins = Array.from({ length: HUES }, () => ({
    w: 0,
    x: 0,
    y: 0,
    s: 0,
    l: 0,
  }));
  let vivid = 0;
  for (let i = 0; i + 3 < data.length; i += 4) {
    const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
    const chroma = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
    if (chroma < MIN_CHROMA) continue;
    vivid++;
    const [h, s, l] = toHsl(r, g, b);
    const bin = bins[Math.floor(h / (360 / HUES)) % HUES];
    const angle = (h * Math.PI) / 180;
    bin.w += chroma;
    bin.x += Math.cos(angle) * chroma;
    bin.y += Math.sin(angle) * chroma;
    bin.s += s * chroma;
    bin.l += l * chroma;
  }
  if (vivid <= (data.length / 4) * 0.04) {
    const at = Math.min(CLOTHS.length - 1, Math.floor(seed * CLOTHS.length));
    const [h, s, l] = CLOTHS[at];
    return { main: hslHex(h, s, l), accent: hslHex(h, 0.45, 0.82) };
  }
  const clamp = (v: number, lo: number, hi: number) =>
    Math.min(hi, Math.max(lo, v));
  const read = (bin: (typeof bins)[number]) => ({
    h: ((Math.atan2(bin.y, bin.x) * 180) / Math.PI + 360) % 360,
    s: bin.s / bin.w,
    l: bin.l / bin.w,
  });
  const ranked = bins.filter((b) => b.w > 0).sort((a, b) => b.w - a.w);
  const first = read(ranked[0]);
  const main = hslHex(
    first.h,
    clamp(first.s, 0.52, 0.88),
    clamp(first.l, 0.28, 0.52)
  );
  const other = ranked
    .slice(1)
    .filter((b) => b.w > ranked[0].w * 0.12)
    .map(read)
    .find((c) => {
      const gap = Math.abs(c.h - first.h);
      return Math.min(gap, 360 - gap) > 45;
    });
  return {
    main,
    accent: other
      ? hslHex(other.h, clamp(other.s, 0.5, 0.9), clamp(other.l, 0.42, 0.66))
      : hslHex(first.h, 0.6, 0.84),
  };
}
