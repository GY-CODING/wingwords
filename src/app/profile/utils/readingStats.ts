import type { UserProfileBook } from '@/domain/user.model';
import type { Stats } from '@/domain/stats.model';
import { SceneBook, toSceneBook } from '@/utils/three/sceneBooks';
import { EBookStatus } from '@gycoding/nebula';

const finishedAt = (book: UserProfileBook): Date | null => {
  const { status, endDate } = book.userData ?? {};
  if (status !== EBookStatus.READ || !endDate) return null;
  const date = new Date(endDate);
  return Number.isNaN(date.getTime()) ? null : date;
};

/** Years with a finished book, newest first. */
export function finishedYears(books: UserProfileBook[]): number[] {
  const years = new Set<number>();
  for (const book of books) {
    const end = finishedAt(book);
    if (end) years.add(end.getFullYear());
  }
  return [...years].sort((a, b) => b - a);
}

/** The books finished in each month of a year, January first. */
export function monthColumns(
  books: UserProfileBook[],
  year: number
): SceneBook[][] {
  const months: { book: SceneBook; end: number }[][] = Array.from(
    { length: 12 },
    () => []
  );
  for (const book of books) {
    const end = finishedAt(book);
    if (end?.getFullYear() === year)
      months[end.getMonth()].push({
        book: toSceneBook(book),
        end: end.getTime(),
      });
  }
  return months.map((column) =>
    column.sort((a, b) => a.end - b.end).map(({ book }) => book)
  );
}

/** The longest run of months in a row with a finished book. */
export function monthStreak(counts: number[]): number {
  let best = 0;
  let run = 0;
  for (const n of counts) {
    run = n > 0 ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return best;
}

export const DNA_TRAITS = [
  'completionist',
  'critic',
  'rater',
  'diverse',
  'seriesFan',
  'active',
] as const;
export type DnaTrait = (typeof DNA_TRAITS)[number];

/** Six habits from 0 to 100. */
export function readerDna(stats: Stats): { trait: DnaTrait; score: number }[] {
  const read = Math.max(stats.bookStatus[EBookStatus.READ] ?? 0, 1);
  const raw: Record<DnaTrait, number> = {
    completionist: stats.readingCompletionRate,
    critic: (stats.reviewedBooks / read) * 100,
    rater: (stats.ratings.totalRatedBooks / read) * 100,
    diverse: (Object.keys(stats.authors).length / read) * 100,
    seriesFan: stats.seriesTracked * 5,
    active: (stats.booksReadThisYear / 20) * 100,
  };
  return DNA_TRAITS.map((trait) => ({
    trait,
    score: Math.min(Math.round(raw[trait]), 100),
  }));
}

export const PACES = ['speed', 'steady', 'casual', 'slow'] as const;
export type Pace = (typeof PACES)[number];

/** The last day of each pace; whatever takes longer is slow. */
const PACE_LIMITS = [5, 14, 30];

export function paceOf(days: number): Pace {
  const i = PACE_LIMITS.findIndex((limit) => days <= limit);
  return PACES[i < 0 ? 3 : i];
}

/** Where the marker goes, 0 to 1, on a scale with four equal stretches. */
export function pacePosition(days: number): number {
  const edges = [0, ...PACE_LIMITS, 60];
  if (days > 60) return 1;
  const i = edges.findIndex((edge, at) => at > 0 && days <= edge);
  return (i - 1 + (days - edges[i - 1]) / (edges[i] - edges[i - 1])) / 4;
}

/** The books you have opened, newest first, as they would lie in a pile. */
export function readingPile(books: UserProfileBook[]): SceneBook[] {
  const when = (b: UserProfileBook) =>
    b.userData?.status === EBookStatus.READING
      ? Infinity
      : (finishedAt(b)?.getTime() ?? 0);
  return books
    .filter(
      (b) =>
        b.userData?.status === EBookStatus.READ ||
        b.userData?.status === EBookStatus.READING
    )
    .map((book) => ({ book, at: when(book) }))
    .sort((a, b) => (a.at === b.at ? 0 : b.at - a.at))
    .map(({ book }) => toSceneBook(book))
    .filter((b) => b.pageCount > 0);
}

/** A sheet is 0.1 mm and has two pages; both boards add 3 mm. */
export function pileMetres(pages: number, books: number): number {
  return (pages * 0.05 + books * 3) / 1000;
}

export interface AuthorShelf {
  name: string;
  count: number;
  id?: number;
  covers: SceneBook[];
}

/** The authors you have read most, with the books you read of each one. */
export function authorShelves(
  books: UserProfileBook[],
  limit: number
): AuthorShelf[] {
  const byName = new Map<string, AuthorShelf>();
  for (const book of books) {
    const name = book.author?.name;
    if (!name || book.userData?.status !== EBookStatus.READ) continue;
    const shelf = byName.get(name) ?? {
      name,
      count: 0,
      id: book.author.id,
      covers: [],
    };
    shelf.count++;
    if (shelf.covers.length < 5) shelf.covers.push(toSceneBook(book));
    byName.set(name, shelf);
  }
  return [...byName.values()]
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, limit);
}

/** Half stars from 0.5 to 5 with how many books got each. */
export function ratingSteps(
  distribution: Record<string, number>
): { stars: number; count: number }[] {
  return Array.from({ length: 10 }, (_, i) => {
    const stars = (i + 1) / 2;
    return { stars, count: distribution[String(stars)] ?? 0 };
  });
}

export function countByStatus(
  books: UserProfileBook[]
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const b of books) {
    const s = b.userData?.status;
    if (s) out[s] = (out[s] ?? 0) + 1;
  }
  return out;
}
