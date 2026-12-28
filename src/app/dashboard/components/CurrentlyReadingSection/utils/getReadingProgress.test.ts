import { getReadingProgress } from './getReadingProgress';

describe('getReadingProgress', () => {
  it.each([
    [0.5, 300, { pagesRead: 150, progressPercentage: 50, hasPageCount: true }],
    [0.25, 0, { pagesRead: 0, progressPercentage: 25, hasPageCount: false }],
    [-3, 100, { pagesRead: 0, progressPercentage: 0, hasPageCount: true }],
    [NaN, 100, { pagesRead: 0, progressPercentage: 0, hasPageCount: true }],
    [
      120,
      240.4,
      { pagesRead: 120, progressPercentage: 50, hasPageCount: true },
    ],
    [500, 200, { pagesRead: 500, progressPercentage: 100, hasPageCount: true }],
    [
      80,
      Infinity,
      { pagesRead: 80, progressPercentage: 0, hasPageCount: false },
    ],
  ])('reads progress %p of %p pages', (progress, pageCount, expected) => {
    expect(getReadingProgress(progress, pageCount)).toEqual(expected);
  });
});
