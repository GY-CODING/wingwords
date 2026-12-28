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

export function profileTabHref(basePath: string, tab: number): string {
  return tab === PROFILE_TABS.LIBRARY ? basePath : `${basePath}?tab=${tab}`;
}
