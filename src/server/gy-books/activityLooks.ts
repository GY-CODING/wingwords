import 'server-only';
import type { ActivityLook, ReadBook } from '@/domain/activityLook.model';
import { readBookKey } from '@/domain/activityLook.model';
import type { Edition } from '@/domain/HardcoverBook';
import { TtlCache } from '../cache/ttlCache';
import { catalogue } from '../hardcover/catalogue';
import { bookRepository } from './book.repository';

/** Reading them takes the reader's whole library, so they are kept for a while. */
const readerEditions = new TtlCache<Record<string, string>>({
  ttlMs: 10 * 60_000,
  maxEntries: 500,
});

const loadEditions = async (profileIds: string[]) => {
  const loaded = await Promise.all(
    profileIds.map(async (id) => {
      try {
        return [[id, await bookRepository.editionsByProfile(id)]] as const;
      } catch {
        // One reader failing must not take the others' editions away.
        return [];
      }
    })
  );
  return new Map(loaded.flat());
};

/**
 * Title and cover of each book in the edition its reader chose. An activity
 * only names the book, which alone would show the default edition.
 */
export async function getActivityLooks(
  reads: ReadBook[]
): Promise<Record<string, ActivityLook>> {
  const [chosen, covers] = await Promise.all([
    readerEditions.getMany(
      reads.map((r) => r.profileId),
      loadEditions
    ),
    catalogue.getCovers(reads.map((r) => r.bookId)),
  ]);
  const editionIdOf = ({ profileId, bookId }: ReadBook) =>
    String(chosen.get(profileId)?.[bookId] ?? '');
  const editions = await catalogue
    .getEditions(reads.map(editionIdOf))
    .catch(() => new Map<string, Edition>());

  return Object.fromEntries(
    reads.map((read) => {
      const edition = editions.get(editionIdOf(read));
      const look: ActivityLook = {
        title: edition?.title || null,
        coverUrl: edition?.cached_image?.url || covers[read.bookId] || null,
      };
      return [readBookKey(read), look];
    })
  );
}

export const clearActivityLooks = () => readerEditions.clear();
