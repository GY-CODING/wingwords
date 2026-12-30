import {
  coverPalette,
  hslHex,
  inkFor,
  luminance,
  parseHex,
  shade,
} from './color';

describe('color', () => {
  it('normalises hex and falls back', () => {
    expect(parseHex('ABCDEF')).toBe('#abcdef');
    expect(parseHex('#123456')).toBe('#123456');
    expect(parseHex(undefined)).toBe('#4a1d5e');
    expect(parseHex('red', '#000000')).toBe('#000000');
  });

  it('measures luminance and picks readable ink', () => {
    expect(luminance('#ffffff')).toBeCloseTo(1);
    expect(luminance('#000000')).toBe(0);
    expect(luminance('#030303')).toBeGreaterThan(0);
    expect(inkFor('#f5e9c8')).toBe('#1a1320');
    expect(inkFor('#1e5b6e')).toBe('#ffffff');
  });

  it('darkens and lightens within range', () => {
    expect(shade('#808080', -0.5)).toBe('#404040');
    expect(shade('#ffffff', 0.5)).toBe('#ffffff');
    expect(shade('#000000', -1)).toBe('#000000');
  });

  it('turns hue, saturation and lightness into hex', () => {
    expect(hslHex(0, 1, 0.5)).toBe('#ff0000');
    expect(hslHex(120, 1, 0.5)).toBe('#00ff00');
    expect(hslHex(240, 1, 0.25)).toBe('#000080');
  });

  const cover = (...parts: [number[], number][]) =>
    parts.flatMap(([rgb, n]) =>
      Array(n)
        .fill([...rgb, 255])
        .flat()
    );
  const hot = (hex: string) =>
    [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));

  it('picks the main hue of a cover and a second one apart from it', () => {
    const { main, accent } = coverPalette(
      cover([[200, 20, 30], 10], [[20, 40, 200], 5], [[250, 250, 250], 20])
    );
    const [r, g, b] = hot(main);
    expect(r).toBeGreaterThan(Math.max(g, b) * 2);
    const [ar, , ab] = hot(accent);
    expect(ab).toBeGreaterThan(ar);
  });

  it('uses a light tone of the same hue when there is no second one', () => {
    const { main, accent } = coverPalette(cover([[20, 160, 60], 10]));
    expect(luminance(accent)).toBeGreaterThan(luminance(main));
    const [r, g, b] = hot(accent);
    expect(g).toBeGreaterThan(Math.max(r, b));
  });

  it('gives a coloured binding to a cover in black and white', () => {
    const grey = cover([[240, 240, 240], 10], [[10, 10, 10], 10]);
    const first = coverPalette(grey, 0);
    expect(first).toEqual(coverPalette([]));
    expect(coverPalette(grey, 0.99).main).not.toBe(first.main);
    expect(coverPalette(grey, 1).main).toBe(coverPalette(grey, 0.99).main);
    const [r, g, b] = hot(first.main);
    expect(Math.max(r, g, b) - Math.min(r, g, b)).toBeGreaterThan(40);
  });
});
