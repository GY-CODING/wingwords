import { EBookStatus } from '@gycoding/nebula';

interface LibraryEntry {
  id: string | number;
  userData?: { status?: EBookStatus | string | null } | null;
}

export interface ListReadStats {
  readCount: number;
  readPercent: number;
}

const FINISHED = new Set<string>([EBookStatus.READ, EBookStatus.RATE]);

/** How many books of a list the user has finished, counted from their library. */
export function listReadStats(
  library: readonly LibraryEntry[] | null | undefined,
  listBookIds: readonly string[]
): ListReadStats {
  if (!library || listBookIds.length === 0)
    return { readCount: 0, readPercent: 0 };
  const listIds = new Set(listBookIds);
  const readCount = library.filter(
    (b) => listIds.has(String(b.id)) && FINISHED.has(String(b.userData?.status))
  ).length;
  return {
    readCount,
    readPercent: Math.round((readCount / listBookIds.length) * 100),
  };
}
