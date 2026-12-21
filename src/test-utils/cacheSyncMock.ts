import type { CacheSync } from '@/hooks/cache/useCacheSync';

const resolved = () =>
  jest.fn<Promise<void>, []>().mockResolvedValue(undefined);

/** `useCacheSync` double for hook unit tests (no Redux store or user context). */
export const createCacheSyncMock = (
  overrides: Partial<CacheSync> = {}
): CacheSync => ({
  bookSaved: resolved(),
  bookRemoved: resolved(),
  libraryReplaced: resolved(),
  friendshipChanged: resolved(),
  ownProfileChanged: resolved(),
  listsChanged: resolved(),
  ...overrides,
});
