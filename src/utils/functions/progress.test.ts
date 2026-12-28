import { ratioToPercent, truncatePercent } from './progress';

describe('truncatePercent', () => {
  it.each([
    [55.000000000000001, 55],
    [55.9, 55],
    [28.999999999999996, 29],
    [100, 100],
    [0, 0],
  ])('%p → %p', (value, expected) => {
    expect(truncatePercent(value)).toBe(expected);
  });
});

describe('ratioToPercent', () => {
  it.each([
    [0.55, 55],
    [0.29, 29],
    [0.555, 55],
    [0.999, 99],
    [1, 100],
  ])('%p → %p%%', (ratio, expected) => {
    expect(ratioToPercent(ratio)).toBe(expected);
  });
});
