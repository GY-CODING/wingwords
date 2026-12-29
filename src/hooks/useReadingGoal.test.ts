import { act, renderHook } from '@testing-library/react';
import { DEFAULT_GOAL, useReadingGoal } from './useReadingGoal';

describe('useReadingGoal', () => {
  beforeEach(() => window.localStorage.clear());

  it('starts at the default and keeps what you set', () => {
    const { result } = renderHook(() => useReadingGoal());
    expect(result.current[0]).toBe(DEFAULT_GOAL);
    act(() => result.current[1](40));
    expect(result.current[0]).toBe(40);
    expect(window.localStorage.getItem('ww.readingGoal')).toBe('40');
  });

  it('reads a saved goal and clamps bad values', () => {
    window.localStorage.setItem('ww.readingGoal', '12');
    const { result } = renderHook(() => useReadingGoal());
    expect(result.current[0]).toBe(12);
    act(() => result.current[1](0));
    expect(result.current[0]).toBe(DEFAULT_GOAL);
    act(() => result.current[1](9999));
    expect(result.current[0]).toBe(500);
  });

  it('ignores a broken saved value', () => {
    window.localStorage.setItem('ww.readingGoal', 'abc');
    const { result } = renderHook(() => useReadingGoal());
    expect(result.current[0]).toBe(DEFAULT_GOAL);
  });
});
