import { dominantHex, inkFor, luminance, parseHex, shade } from './color';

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

  it('finds the colour of a cover, favouring vivid pixels', () => {
    expect(dominantHex([])).toBe('#4a1d5e');
    expect(dominantHex([0, 0, 0, 255])).toBe('#000000');
    const [r, g] = [1, 3].map((i) =>
      Number.parseInt(
        dominantHex([255, 0, 0, 255, 128, 128, 128, 255]).slice(i, i + 2),
        16
      )
    );
    expect(r).toBeGreaterThan(230);
    expect(g).toBeLessThan(30);
  });
});
