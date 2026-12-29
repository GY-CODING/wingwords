import { range } from './range';

describe('range', () => {
  it('lists the indexes up to length', () => {
    expect(range(3)).toEqual([0, 1, 2]);
    expect(range(0)).toEqual([]);
  });
});
