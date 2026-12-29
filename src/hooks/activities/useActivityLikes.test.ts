import { act, renderHook } from '@testing-library/react';
import type React from 'react';
import { useActivityLikes } from './useActivityLikes';

const click = { stopPropagation: jest.fn() } as unknown as React.MouseEvent;
const activity = { activityId: 'a1', profileId: 'p1', likes: ['u2'] };

describe('useActivityLikes', () => {
  it('likes at once and keeps what the back answers', async () => {
    let resolve: (v: string[] | null) => void = () => {};
    const toggle = jest.fn(
      () => new Promise<string[] | null>((r) => (resolve = r))
    );
    const { result } = renderHook(() =>
      useActivityLikes(activity, 'u1', toggle)
    );
    expect(result.current.isLiked).toBe(false);

    let pending: Promise<void> = Promise.resolve();
    act(() => {
      pending = result.current.handleLike(click);
    });
    expect(result.current.likes).toEqual(['u2', 'u1']);
    expect(result.current.isLiking).toBe(true);
    expect(toggle).toHaveBeenCalledWith('a1', 'p1');

    await act(async () => {
      resolve(['u1', 'u2', 'u3']);
      await pending;
    });
    expect(result.current.likes).toEqual(['u1', 'u2', 'u3']);
    expect(result.current.isLiking).toBe(false);
  });

  it('unlikes and goes back when the back fails', async () => {
    const toggle = jest.fn().mockResolvedValue(null);
    const { result } = renderHook(() =>
      useActivityLikes({ ...activity, likes: ['u1'] }, 'u1', toggle)
    );
    expect(result.current.isLiked).toBe(true);
    await act(async () => {
      await result.current.handleLike(click);
    });
    expect(result.current.likes).toEqual(['u1']);
  });

  it('does nothing without a session or an activity id', async () => {
    const toggle = jest.fn();
    const { result } = renderHook(() =>
      useActivityLikes({ activityId: '', profileId: 'p1' }, undefined, toggle)
    );
    expect(result.current.likes).toEqual([]);
    expect(result.current.isLiked).toBe(false);
    await act(async () => {
      await result.current.handleLike(click);
    });
    expect(toggle).not.toHaveBeenCalled();
  });
});
