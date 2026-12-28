import { indexAt, wrap } from './showcaseMath';

describe('showcaseMath', () => {
  it.each([
    [3, 1, 0],
    [1, 5, 1],
    [4, 5, -1],
    [-1, 5, -1],
    [3, 6, 3],
  ])('wrap(%p, %p) is %p', (d, n, expected) => {
    expect(wrap(d, n)).toBe(expected);
  });

  it.each([
    [2.4, 5, 2],
    [-1, 5, 4],
    [7, 5, 2],
    [3, 0, 0],
  ])('indexAt(%p, %p) is %p', (p, n, expected) => {
    expect(indexAt(p, n)).toBe(expected);
  });
});
