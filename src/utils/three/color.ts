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

/** The colour a cover is remembered by: vivid pixels weigh more than grey ones. */
export function dominantHex(data: ArrayLike<number>): string {
  const sum = [0, 0, 0];
  let total = 0;
  for (let i = 0; i + 3 < data.length; i += 4) {
    const max = Math.max(data[i], data[i + 1], data[i + 2]);
    const min = Math.min(data[i], data[i + 1], data[i + 2]);
    const weight = 0.12 + (max ? (max - min) / max : 0) * (max / 255);
    for (let c = 0; c < 3; c++) sum[c] += data[i + c] * weight;
    total += weight;
  }
  if (!total) return parseHex(undefined);
  return `#${sum
    .map((c) =>
      Math.round(c / total)
        .toString(16)
        .padStart(2, '0')
    )
    .join('')}`;
}
