import { shortestWay, wrapIndex } from './showcase';

describe('showcase', () => {
  it('goes round the shortest way', () => {
    expect(shortestWay(4, 5)).toBe(-1);
    expect(shortestWay(-4, 5)).toBe(1);
    expect(shortestWay(2, 5)).toBe(2);
    expect(shortestWay(3, 1)).toBe(0);
  });

  it('keeps the index inside the ring', () => {
    expect(wrapIndex(-1, 5)).toBe(4);
    expect(wrapIndex(5.4, 5)).toBe(0);
    expect(wrapIndex(3, 0)).toBe(0);
  });
});
