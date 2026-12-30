import {
  arrangeShelf,
  bookThickness,
  hashUnit,
  layoutShelf,
} from './shelfLayout';

const books = (n: number, pages = 320) =>
  Array.from({ length: n }, (_, i) => ({ id: `book-${i}`, pageCount: pages }));

describe('shelfLayout', () => {
  it('hashes ids to a stable unit value', () => {
    expect(hashUnit('abc')).toBe(hashUnit('abc'));
    expect(hashUnit('abc')).not.toBe(hashUnit('abc', 3));
    expect(hashUnit('abc')).toBeGreaterThanOrEqual(0);
    expect(hashUnit('abc')).toBeLessThan(1);
  });

  it('sizes thickness from the page count', () => {
    expect(bookThickness(0)).toBeCloseTo(0.12 + 320 / 2600);
    expect(bookThickness(Number.NaN)).toBeCloseTo(0.12 + 320 / 2600);
    expect(bookThickness(10)).toBe(0.14);
    expect(bookThickness(5000)).toBe(0.5);
  });

  it('keeps a small library on one row of the minimum width', () => {
    const layout = layoutShelf(books(5));
    expect(layout.rows).toBe(1);
    expect(layout.width).toBe(6.6);
    expect(layout.slots.every((s) => s.row === 0)).toBe(true);
    expect(layout.slots[0].x).toBeLessThan(layout.slots[1].x);
  });

  it('spreads a big library over rows and never past the edges', () => {
    const layout = layoutShelf(books(300, 900));
    expect(layout.rows).toBe(5);
    expect(new Set(layout.slots.map((s) => s.row)).size).toBe(5);
    for (const s of layout.slots) {
      expect(s.x - s.thickness / 2).toBeGreaterThanOrEqual(
        -layout.width / 2 - 1e-9
      );
      expect(s.x + s.thickness / 2).toBeLessThanOrEqual(
        layout.width / 2 + 1e-9
      );
    }
  });

  it('uses more rows in a narrow space', () => {
    const rows = (ratio: number) => layoutShelf(books(100), ratio).rows;
    expect(rows(0.6)).toBeGreaterThan(rows(1.6));
  });

  it('leaves no empty row at the bottom', () => {
    const { slots, rows } = layoutShelf(books(35), 0.5);
    expect(rows).toBe(Math.max(...slots.map((s) => s.row)) + 1);
  });

  it('handles an empty library', () => {
    expect(layoutShelf([])).toEqual({ slots: [], rows: 1, width: 6.6 });
  });

  it('fills the end of a row with air around its covers', () => {
    const row = [
      { id: 'a', pageCount: 300 },
      { id: 'b', pageCount: 300, faceOut: true },
      { id: 'c', pageCount: 300 },
    ];
    const [a, b, c] = layoutShelf(row).slots;
    const tight = b.span / 2 + a.span / 2;
    expect(b.x - a.x - tight).toBeCloseTo(0.415);
    expect(c.x - b.x - tight).toBeCloseTo(0.415);

    const full = layoutShelf(
      books(60).map((s, i) => ({ ...s, faceOut: i % 7 === 3 }))
    );
    for (const s of full.slots)
      expect(Math.abs(s.x) + s.span / 2).toBeLessThanOrEqual(
        full.width / 2 + 1e-9
      );
  });

  it('gives a cover to the front the room of its width', () => {
    const [face, spine] = layoutShelf([
      { id: 'a', pageCount: 300, faceOut: true },
      { id: 'b', pageCount: 300 },
    ]).slots;
    expect(face.faceOut).toBe(true);
    expect(face.span).toBeGreaterThan(face.depth);
    expect(spine.span).toBe(spine.thickness);
    expect(spine.x - face.x).toBeGreaterThan(face.span / 2);
  });
});

describe('arrangeShelf', () => {
  const shelf = (n: number, over: object = {}) =>
    Array.from({ length: n }, (_, i) => ({
      id: `${i}`,
      coverUrl: 'c',
      rating: i % 5,
      status: 'READ',
      ...over,
    }));

  it('turns one in seven to the front, spread and with none lost', () => {
    const books = shelf(28);
    books[20].status = 'READING';
    const out = arrangeShelf(books);
    expect(out).toHaveLength(28);
    expect(new Set(out.map((b) => b.id)).size).toBe(28);
    const faces = out.flatMap((b, i) => (b.faceOut ? [i] : []));
    expect(faces).toEqual([3, 10, 17, 24]);
    expect(out[3].id).toBe('20');
  });

  it('never turns a book without a cover, and copes with tiny shelves', () => {
    expect(
      arrangeShelf(shelf(9, { coverUrl: null })).some((b) => b.faceOut)
    ).toBe(false);
    expect(arrangeShelf(shelf(1)).map((b) => b.faceOut)).toEqual([true]);
    expect(arrangeShelf([])).toEqual([]);
  });
});
