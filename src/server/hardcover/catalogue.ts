import 'server-only';
import type HardcoverBook from '@/domain/HardcoverBook';
import type { Edition } from '@/domain/HardcoverBook';
import {
  mapHardcoverBookToBook,
  mapHardcoverBooksToList,
} from '@/mapper/mapHardcoverToBookToBook';
import { DEFAULT_COVER_IMAGE } from '@/utils/constants/constants';
import {
  GET_BOOK_BY_ID_QUERY,
  GET_BOOKS_BY_IDS_QUERY,
  GET_EDITIONS_BY_IDS_QUERY,
} from '@/utils/constants/Query';
import { TtlCache } from '../cache/ttlCache';
import { queryHardcover } from './hardcoverClient';

const HOUR = 3_600_000;
const BATCH_SIZE = 100;

/** About 1 KB each: a few MB when full. */
const books = new TtlCache<HardcoverBook>({
  ttlMs: 24 * HOUR,
  maxEntries: 5000,
});
const editions = new TtlCache<Edition>({ ttlMs: 24 * HOUR, maxEntries: 5000 });
/** With all their editions, up to 200 KB each. */
const details = new TtlCache<HardcoverBook>({ ttlMs: HOUR, maxEntries: 60 });

const isId = (id: unknown) => /^\d+$/.test(String(id));

/** Loads in batches whatever `field` of the query brings, by its id. */
async function loadByIds<TRaw extends { id: number }>(
  ids: string[],
  query: string,
  field: string
): Promise<TRaw[]> {
  const batches: number[][] = [];
  for (let i = 0; i < ids.length; i += BATCH_SIZE)
    batches.push(ids.slice(i, i + BATCH_SIZE).map(Number));
  const results = await Promise.all(
    batches.map((batch) =>
      queryHardcover<Record<string, TRaw[]>>(query, { ids: batch })
    )
  );
  return results.flatMap((data) => data?.[field] ?? []);
}

const getEditions = (ids: string[]) =>
  editions.getMany(ids.filter(isId), async (missing) => {
    const raws = await loadByIds<Edition>(
      missing,
      GET_EDITIONS_BY_IDS_QUERY,
      'editions'
    );
    return new Map(raws.map((edition) => [String(edition.id), edition]));
  });

const getPlainBooks = (ids: string[]) =>
  books.getMany(ids.filter(isId), async (missing) => {
    const raws = await loadByIds(missing, GET_BOOKS_BY_IDS_QUERY, 'books');
    return new Map(mapHardcoverBooksToList(raws).map((b) => [b.id, b]));
  });

export const catalogue = {
  /** Title, cover and pages of each edition, by its id. */
  getEditions,

  /**
   * Books in the order asked for. A popular book has hundreds of editions, so
   * they only carry the chosen one, given as `{ [bookId]: editionId }`.
   */
  async getBooks(
    ids: (string | number)[],
    chosen: Record<string, string> = {}
  ): Promise<HardcoverBook[]> {
    const wanted = [...new Set(ids.map(String))];
    const [found, looks] = await Promise.all([
      getPlainBooks(wanted),
      // Without its edition the book still has the default title and cover.
      getEditions(
        wanted.flatMap((id) => (chosen[id] ? [String(chosen[id])] : []))
      ).catch(() => new Map<string, Edition>()),
    ]);
    return wanted.flatMap((id) => {
      const book = found.get(id);
      if (!book) return [];
      const edition = looks.get(String(chosen[id]));
      return [{ ...book, editions: edition ? [edition] : [] }];
    });
  },

  /** `{ [bookId]: coverUrl }` of the books that have one. */
  async getCovers(ids: (string | number)[]): Promise<Record<string, string>> {
    const found = await getPlainBooks(ids.map(String));
    return Object.fromEntries(
      [...found].flatMap(([id, { cover }]) =>
        cover.url && cover.url !== DEFAULT_COVER_IMAGE ? [[id, cover.url]] : []
      )
    );
  },

  /** One book with all its editions; `null` when Hardcover does not know it. */
  async getBook(id: string): Promise<HardcoverBook | null> {
    const found = await details.getMany([id], async () => {
      const data = await queryHardcover<{ books_by_pk?: unknown }>(
        GET_BOOK_BY_ID_QUERY,
        { id: Number.parseInt(id, 10) }
      );
      const raw = data?.books_by_pk;
      return new Map(raw ? [[id, mapHardcoverBookToBook(raw)]] : []);
    });
    return found.get(id) ?? null;
  },

  clear(): void {
    books.clear();
    editions.clear();
    details.clear();
  },
};
