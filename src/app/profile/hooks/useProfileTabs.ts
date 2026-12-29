import { useSearchParams } from 'next/navigation';
import { useCallback } from 'react';
import { parseProfileTab, profileTabSearch } from '../utils/profileTabs';

/** The open tab lives in the address, so it survives a reload and can be shared. */
export function useProfileTabs() {
  const tab = parseProfileTab(useSearchParams().get('tab'));
  const setTab = useCallback((next: number) => {
    const { pathname, search } = window.location;
    // Not through the router: nothing has to be asked to the server again.
    window.history.replaceState(
      null,
      '',
      pathname + profileTabSearch(search, next)
    );
  }, []);
  return { tab, setTab };
}
