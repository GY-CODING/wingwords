export interface ShelfInput {
  id: string;
  pageCount: number;
  /** Shown with its cover to the front, as shops do. */
  faceOut?: boolean;
}

export interface ShelfSlot {
  id: string;
  row: number;
  x: number;
  thickness: number;
  height: number;
  depth: number;
  /** Room it takes along the shelf. */
  span: number;
  faceOut: boolean;
}

export interface ShelfLayout {
  slots: ShelfSlot[];
  rows: number;
  width: number;
}

export const SHELF_ROW_HEIGHT = 2.2;
const MIN_WIDTH = 6.6;
const MAX_ROWS = 5;
const GAP = 0.015;
const FACE_HEIGHT = 1.66;
const COVER_RATIO = 2 / 3;
const FACE_MARGIN = 0.07;
/** The most a cover to the front is set apart from its neighbours. */
const MAX_AIR = 0.4;
/** One cover to the front for this many books. */
const FACE_EVERY = 7;

/** Stable 0..1 value per id, so a book keeps its size between visits. */
export function hashUnit(id: string, salt = 0): number {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

export function bookThickness(pageCount: number): number {
  const pages = Number.isFinite(pageCount) && pageCount > 0 ? pageCount : 320;
  return Math.min(0.5, Math.max(0.14, 0.12 + pages / 2600));
}

/**
 * Turns the best books to the front (open now, then the best rated) and spreads
 * them among the spines, so every shelf has a few covers to look at.
 */
export function arrangeShelf<
  T extends { coverUrl: string | null; rating: number; status: string },
>(books: T[]): (T & { faceOut: boolean })[] {
  const worth = (b: T) => (b.status === 'READING' ? 10 : 0) + b.rating;
  const chosen = books
    .filter((b) => b.coverUrl)
    .sort((a, b) => worth(b) - worth(a))
    .slice(0, Math.ceil(books.length / FACE_EVERY));
  const faces = new Set(chosen);
  const out: (T & { faceOut: boolean })[] = [];
  let placed = 0;
  for (const book of books.filter((b) => !faces.has(b))) {
    if (placed < chosen.length && out.length >= placed * FACE_EVERY + 3)
      out.push({ ...chosen[placed++], faceOut: true });
    out.push({ ...book, faceOut: false });
  }
  for (const book of chosen.slice(placed)) out.push({ ...book, faceOut: true });
  return out;
}

/** `ratio` is the width over the height of the space the bookcase has to fill. */
export function layoutShelf(books: ShelfInput[], ratio = 1.2): ShelfLayout {
  const sizes = books.map((b) => {
    const thickness = bookThickness(b.pageCount);
    if (b.faceOut) {
      const depth = FACE_HEIGHT * COVER_RATIO;
      return {
        id: b.id,
        thickness,
        height: FACE_HEIGHT,
        depth,
        span: depth + FACE_MARGIN * 2,
        faceOut: true,
      };
    }
    return {
      id: b.id,
      thickness,
      height: 1.3 + hashUnit(b.id) * 0.4,
      depth: 1.05 + hashUnit(b.id, 7) * 0.2,
      span: thickness,
      faceOut: false,
    };
  });
  const total = sizes.reduce((sum, s) => sum + s.span + GAP, 0);
  const rows = Math.min(
    MAX_ROWS,
    Math.max(1, Math.round(Math.sqrt(total / (SHELF_ROW_HEIGHT * ratio))))
  );
  const width = Math.max(MIN_WIDTH, (total / rows) * 1.04);

  const slots: ShelfSlot[] = [];
  const rowEnds: number[] = [0];
  let row = 0;
  let x = 0;
  for (const s of sizes) {
    if (x + s.span > width && row < rows - 1) {
      row++;
      x = 0;
      rowEnds.push(0);
    }
    slots.push({ ...s, row, x: x + s.span / 2 });
    x += s.span + GAP;
    rowEnds[row] = x;
  }
  const finalWidth = Math.max(width, ...rowEnds);
  // What is left of a row goes around its covers: they are the ones on display.
  for (let r = 0; r <= row; r++) {
    const inRow = slots.filter((s) => s.row === r);
    const faces = inRow.filter((s) => s.faceOut).length;
    if (!faces) continue;
    const air = Math.min(MAX_AIR, (finalWidth - rowEnds[r]) / (faces * 2));
    let shift = 0;
    for (const slot of inRow) {
      if (slot.faceOut) shift += air;
      slot.x += shift;
      if (slot.faceOut) shift += air;
    }
  }
  for (const slot of slots) slot.x -= finalWidth / 2;
  // A narrow space can ask for more rows than the books fill.
  return { slots, rows: row + 1, width: finalWidth };
}
