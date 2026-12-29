import type HardcoverBook from '@/domain/HardcoverBook';
import { BookHelpers } from '@/domain/HardcoverBook';
import { Stats } from '@/domain/stats.model';

/**
 * Returns the most accurate page count for a book:
 * uses the selected edition's pages when available, falls back to book.pageCount.
 */
function resolvePageCount(book: HardcoverBook): number {
  const edition = BookHelpers.getEditionWithPages(book);
  return edition?.pages ?? book.pageCount ?? 0;
}

const bump = (record: Record<string, number>, key: string) => {
  record[key] = (record[key] || 0) + 1;
};

interface Accumulator {
  totalRatingSum: number;
  ratedBooksCount: number;
  totalReadingDays: number;
  booksWithDates: number;
  seriesSet: Set<string>;
}

/** Days between start and end of a READ book, or null when the dates are missing or reversed. */
function readingDays(startDate?: string | null, endDate?: string | null) {
  if (!startDate || !endDate) return null;
  const ms = new Date(endDate).getTime() - new Date(startDate).getTime();
  const days = Math.round(ms / (1000 * 60 * 60 * 24));
  return days >= 0 ? days : null;
}

function addReadBook(
  stats: Stats,
  acc: Accumulator,
  book: HardcoverBook,
  {
    startDate,
    endDate,
  }: { startDate?: string | null; endDate?: string | null },
  currentYear: number
) {
  const pageCount = resolvePageCount(book);
  const authorName = book.author?.name;
  if (authorName) bump(stats.authors, authorName);

  if (endDate) {
    const end = new Date(endDate);
    if (end.getFullYear() === currentYear) {
      stats.booksReadThisYear++;
      stats.monthlyBooksRead[end.getMonth()]++;
    }
    if (end.getFullYear() === currentYear - 1) stats.booksReadLastYear++;
  }

  const days = readingDays(startDate, endDate);
  if (days !== null) {
    acc.totalReadingDays += days;
    acc.booksWithDates++;
  }

  if (pageCount && pageCount > (stats.longestBook?.pages ?? 0)) {
    stats.longestBook = { title: book.title, pages: pageCount };
  }
}

function addBook(
  stats: Stats,
  acc: Accumulator,
  book: HardcoverBook,
  currentYear: number
) {
  if (!book.userData) return;
  const { status, rating, review } = book.userData;
  const pageCount = resolvePageCount(book) || 0;

  stats.totalBooks++;
  if (status === 'READ' || status === 'READING') stats.totalPages += pageCount;
  if (status === 'WANT_TO_READ') stats.wantToReadPages += pageCount;
  if (status) bump(stats.bookStatus, status);

  if (rating && rating > 0) {
    bump(stats.ratings.distribution, rating.toString());
    acc.totalRatingSum += rating;
    acc.ratedBooksCount++;
  }

  if (status === 'READ')
    addReadBook(stats, acc, book, book.userData, currentYear);
  if (review && review.trim().length > 0) stats.reviewedBooks++;
  book.series?.forEach((s) => acc.seriesSet.add(s.name));
}

/**
 * Calcula las estadísticas de una colección de libros.
 */
export function calculateStats(books: HardcoverBook[]): Stats {
  const currentYear = new Date().getFullYear();

  const stats: Stats = {
    totalBooks: 0,
    totalPages: 0,
    wantToReadPages: 0,
    authors: {},
    bookStatus: {},
    ratings: {
      distribution: {},
      averageRating: 0,
      totalRatedBooks: 0,
    },
    booksReadThisYear: 0,
    booksReadLastYear: 0,
    avgReadingDays: 0,
    reviewedBooks: 0,
    seriesTracked: 0,
    longestBook: null,
    readingCompletionRate: 0,
    monthlyBooksRead: new Array(12).fill(0),
  };

  if (!books || books.length === 0) {
    return stats;
  }

  const acc: Accumulator = {
    totalRatingSum: 0,
    ratedBooksCount: 0,
    totalReadingDays: 0,
    booksWithDates: 0,
    seriesSet: new Set<string>(),
  };

  books.forEach((book) => {
    addBook(stats, acc, book, currentYear);
  });

  const {
    totalRatingSum,
    ratedBooksCount,
    totalReadingDays,
    booksWithDates,
    seriesSet,
  } = acc;

  // Derived calculations
  if (ratedBooksCount > 0) {
    stats.ratings.averageRating =
      Math.round((totalRatingSum / ratedBooksCount) * 10) / 10;
    stats.ratings.totalRatedBooks = ratedBooksCount;
  }

  if (booksWithDates > 0) {
    stats.avgReadingDays = Math.round(totalReadingDays / booksWithDates);
  }

  stats.seriesTracked = seriesSet.size;

  const readCount = stats.bookStatus['READ'] || 0;
  if (stats.totalBooks > 0) {
    stats.readingCompletionRate = Math.round(
      (readCount / stats.totalBooks) * 100
    );
  }

  return stats;
}

/**
 * Ordena los autores por cantidad de libros leídos (descendente).
 *
 * @param authors - Record con nombre de autor y cantidad de libros
 * @returns Array de [nombre, cantidad] ordenado
 *
 * @example
 * ```typescript
 * const sorted = sortAuthorsByCount({ "Brandon Sanderson": 21, "Tolkien": 5 });
 * // [["Brandon Sanderson", 21], ["Tolkien", 5]]
 * ```
 */
export function sortAuthorsByCount(
  authors: Record<string, number>
): [string, number][] {
  return Object.entries(authors).sort((a, b) => b[1] - a[1]);
}

/**
 * Obtiene el top N de autores más leídos.
 *
 * @param authors - Record con nombre de autor y cantidad de libros
 * @param limit - Número máximo de autores a devolver (default: 10)
 * @returns Array de [nombre, cantidad] con los top N autores
 *
 * @example
 * ```typescript
 * const top5 = getTopAuthors(stats.authors, 5);
 * ```
 */
export function getTopAuthors(
  authors: Record<string, number>,
  limit = 10
): [string, number][] {
  return sortAuthorsByCount(authors).slice(0, limit);
}
