import { readingBook } from '@/test-utils/readingBook';
import { readingSpans } from './readingSpans';
import { layoutRiver } from './timelineLayout';

const opened = (id: string, start: Date) =>
  readingBook(id, { status: 'READ', startDate: start.toISOString() });
const spans = readingSpans(
  [
    opened('c', new Date(2026, 1, 1)),
    opened('a', new Date(2025, 10, 3)),
    opened('b', new Date(2025, 11, 5)),
  ],
  new Date(2026, 1, 15)
);

describe('layoutRiver', () => {
  it('is empty without readings', () => {
    expect(layoutRiver([], { step: 200, wave: 40 })).toEqual({
      nodes: [],
      width: 0,
      path: '',
      years: [],
    });
  });

  it('places the books in order along the wave', () => {
    const river = layoutRiver(spans, { step: 200, wave: 40 });
    expect(river.nodes.map((n) => [n.span.id, n.x])).toEqual([
      ['a', 100],
      ['b', 300],
      ['c', 500],
    ]);
    for (const { y } of river.nodes) {
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(40);
    }
    expect(river.width).toBe(600);
    expect(river.path.match(/C/g)).toHaveLength(3);
  });

  it('marks where each year starts', () => {
    const river = layoutRiver(spans, { step: 200, wave: 40 });
    expect(river.nodes.map((n) => n.year)).toEqual([2025, null, 2026]);
    expect(river.years).toEqual([
      { year: 2025, x: 0 },
      { year: 2026, x: 400 },
    ]);
  });
});
