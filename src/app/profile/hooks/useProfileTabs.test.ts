import { act, renderHook } from '@testing-library/react';
import { useSearchParams } from 'next/navigation';
import { PROFILE_TABS } from '../utils/profileTabs';
import { useProfileTabs } from './useProfileTabs';

jest.mock('next/navigation', () => ({ useSearchParams: jest.fn() }));

describe('useProfileTabs', () => {
  it('reads the tab from the address and writes it back', () => {
    window.history.replaceState(null, '', '/profile?view=list&tab=1');
    (useSearchParams as jest.Mock).mockReturnValue(
      new URLSearchParams(window.location.search)
    );
    const { result } = renderHook(() => useProfileTabs());
    expect(result.current.tab).toBe(PROFILE_TABS.LISTS);

    act(() => result.current.setTab(PROFILE_TABS.STATS));
    expect(window.location.pathname + window.location.search).toBe(
      '/profile?view=list&tab=3'
    );
  });

  it.each([
    ['', 0],
    ['tab=6', 0],
    ['tab=-1', 0],
    ['tab=stats', 0],
  ])('opens the library for %p', (query, expected) => {
    (useSearchParams as jest.Mock).mockReturnValue(new URLSearchParams(query));
    expect(renderHook(() => useProfileTabs()).result.current.tab).toBe(
      expected
    );
  });
});
