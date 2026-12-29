export const PROFILE_TABS = {
  LIBRARY: 0,
  LISTS: 1,
  HALL_OF_FAME: 2,
  STATS: 3,
  ACTIVITY: 4,
} as const;

export type ProfileTab = (typeof PROFILE_TABS)[keyof typeof PROFILE_TABS];

/** Tab shown instead of Lists when a visited profile has no public lists. */
export const LISTS_FALLBACK_TAB = PROFILE_TABS.HALL_OF_FAME;

export function resolveProfileTab(tab: number, showListsTab: boolean): number {
  return !showListsTab && tab === PROFILE_TABS.LISTS ? LISTS_FALLBACK_TAB : tab;
}

/** The tab in the address; the library when there is none or it is unknown. */
export function parseProfileTab(value: string | null): number {
  const tab = Number(value);
  return (Object.values(PROFILE_TABS) as number[]).includes(tab)
    ? tab
    : PROFILE_TABS.LIBRARY;
}

/** The same address on another tab, with the library filters untouched. */
export function profileTabSearch(search: string, tab: number): string {
  const params = new URLSearchParams(search);
  if (tab === PROFILE_TABS.LIBRARY) params.delete('tab');
  else params.set('tab', String(tab));
  const query = params.toString();
  return query && `?${query}`;
}
