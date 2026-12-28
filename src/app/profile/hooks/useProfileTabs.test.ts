import { act, renderHook } from '@testing-library/react';
import { useSearchParams } from 'next/navigation';
import { useProfileTabs } from './useProfileTabs';

jest.mock('next/navigation', () => ({ useSearchParams: jest.fn() }));

const withTab = (tab: string | null) =>
  (useSearchParams as jest.Mock).mockReturnValue(
    new URLSearchParams(tab === null ? '' : `tab=${tab}`)
  );

describe('useProfileTabs', () => {
  it.each([
    [null, 0],
    ['3', 3],
    ['5', 5],
    ['6', 0],
    ['-1', 0],
    ['stats', 0],
  ])('opens tab=%p on %p', (tab, expected) => {
    withTab(tab);
    const { result } = renderHook(() => useProfileTabs());
    expect(result.current.tab).toBe(expected);
  });

  it('lets the view change tab', () => {
    withTab(null);
    const { result } = renderHook(() => useProfileTabs());
    act(() => result.current.setTab(2));
    expect(result.current.tab).toBe(2);
  });
});
