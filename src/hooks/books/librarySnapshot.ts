import type HardcoverBook from '@/domain/HardcoverBook';

/** Change the number when the saved shape changes. */
const KEY = 'ww-library-1';

interface Snapshot {
  userId: string;
  books: HardcoverBook[];
}

/** Several hooks save the same library: only the first one writes it. */
let lastSaved: HardcoverBook[] | null = null;

/**
 * The reader's own library as it was the last time, in this browser: shown at
 * once while the real one loads, like the apps do.
 */
export const librarySnapshot = {
  read(userId: string): HardcoverBook[] {
    try {
      const saved = JSON.parse(
        localStorage.getItem(KEY) ?? 'null'
      ) as Snapshot | null;
      return saved?.userId === userId ? saved.books : [];
    } catch {
      return [];
    }
  },

  /** Whether a reader left theirs here: they were logged in last time. */
  exists(): boolean {
    try {
      return localStorage.getItem(KEY) !== null;
    } catch {
      return false;
    }
  },

  save(userId: string, books: HardcoverBook[]): void {
    if (books === lastSaved) return;
    lastSaved = books;
    try {
      localStorage.setItem(KEY, JSON.stringify({ userId, books }));
    } catch {
      // No room or no permission: an old library is worse than none.
      this.clear();
    }
  },

  /** On logout: the browser may be someone else's. */
  clear(): void {
    lastSaved = null;
    try {
      localStorage.removeItem(KEY);
    } catch {
      // Without storage there is nothing to delete.
    }
  },
};
