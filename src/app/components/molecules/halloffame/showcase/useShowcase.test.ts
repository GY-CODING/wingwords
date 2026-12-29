import { act, renderHook } from '@testing-library/react';
import { animate, useReducedMotion } from 'framer-motion';
import type React from 'react';
import { useShowcase } from './useShowcase';

jest.mock('framer-motion', () => ({
  ...jest.requireActual('framer-motion'),
  useReducedMotion: jest.fn(),
  animate: jest.fn(),
}));

const GAP = 100;
const CENTER = 500;
let now = 0;

/** Ends every animation at once, as if the spring had settled. */
(animate as jest.Mock).mockImplementation(
  (
    value: { set: (v: number) => void },
    to: number,
    options?: { onComplete?: () => void }
  ) => {
    value.set(to);
    options?.onComplete?.();
  }
);

const pointer = (clientX: number) =>
  ({
    clientX,
    pointerId: 1,
    currentTarget: {
      getBoundingClientRect: () => ({ left: CENTER - 50, width: 100 }),
      setPointerCapture: jest.fn(),
    },
  }) as unknown as React.PointerEvent<HTMLElement>;
const key = (k: string) =>
  ({ key: k, preventDefault: jest.fn() }) as unknown as React.KeyboardEvent;

function setup({ still = false as boolean | null, total = 5, index = 0 } = {}) {
  (useReducedMotion as jest.Mock).mockReturnValue(still);
  const setCurrentIndex = jest.fn();
  const onOpen = jest.fn();
  const hook = renderHook(
    (props: { currentIndex: number }) =>
      useShowcase({
        total,
        gap: GAP,
        currentIndex: props.currentIndex,
        setCurrentIndex,
        onOpen,
      }),
    { initialProps: { currentIndex: index } }
  );
  const h = () => hook.result.current.handlers;
  const tap = (x: number) =>
    act(() => {
      h().onPointerDown(pointer(x));
      h().onPointerUp(pointer(x));
    });
  return { ...hook, h, tap, setCurrentIndex, onOpen };
}

beforeEach(() => {
  jest.clearAllMocks();
  now = 0;
  jest.spyOn(performance, 'now').mockImplementation(() => now);
});

describe('useShowcase', () => {
  it('steps with the arrows and settles on the book', () => {
    const { result, h, setCurrentIndex } = setup();
    act(() => h().onKeyDown(key('ArrowRight')));
    expect(result.current.pos.get()).toBe(1);
    expect(setCurrentIndex).toHaveBeenLastCalledWith(1);
    expect(result.current.shown).toBe(1);

    act(() => h().onKeyDown(key('ArrowLeft')));
    act(() => h().onKeyDown(key('ArrowLeft')));
    expect(setCurrentIndex).toHaveBeenLastCalledWith(4);

    const other = key('a');
    act(() => h().onKeyDown(other));
    expect(other.preventDefault).not.toHaveBeenCalled();
  });

  it('spins and opens the book in the middle', () => {
    jest.useFakeTimers();
    const { h, tap, onOpen, result } = setup();
    tap(CENTER + 10);
    expect(result.current.spin.get()).toBe(360);
    expect(onOpen).not.toHaveBeenCalled();
    act(() => jest.advanceTimersByTime(500));
    expect(onOpen).toHaveBeenCalledWith(0);

    act(() => h().onKeyDown(key('Enter')));
    act(() => jest.advanceTimersByTime(500));
    expect(onOpen).toHaveBeenCalledTimes(2);
    jest.useRealTimers();
  });

  it('opens at once and jumps without animation when motion is reduced', () => {
    const { tap, onOpen, result, rerender } = setup({ still: true });
    expect(result.current.still).toBe(true);
    tap(CENTER);
    expect(onOpen).toHaveBeenCalledWith(0);

    rerender({ currentIndex: 4 });
    expect(animate).not.toHaveBeenCalled();
    expect(result.current.pos.get()).toBe(-1);
  });

  it('treats an unknown motion preference as motion allowed', () => {
    const { result } = setup({ still: null });
    expect(result.current.still).toBe(false);
  });

  it('moves one or two books when tapping a side cover', () => {
    const { tap, setCurrentIndex } = setup();
    tap(CENTER + GAP);
    expect(setCurrentIndex).toHaveBeenLastCalledWith(1);
    tap(CENTER - 2 * GAP);
    expect(setCurrentIndex).toHaveBeenLastCalledWith(4);
  });

  it('follows the pointer and flings on release', () => {
    const { h, result, setCurrentIndex } = setup();
    act(() => h().onPointerDown(pointer(CENTER)));
    now = 16;
    act(() => h().onPointerMove(pointer(CENTER - 30)));
    expect(result.current.pos.get()).toBeCloseTo(0.3);
    expect(result.current.frac).toBeCloseTo(0.3);
    now = 20;
    act(() => h().onPointerMove(pointer(CENTER - 150)));
    act(() => h().onPointerCancel(pointer(CENTER - 150)));
    // 1.5 books dragged plus the strongest fling (2) lands on book 4.
    expect(setCurrentIndex).toHaveBeenLastCalledWith(4);
  });

  it('ignores moves and releases without a press', () => {
    const { h, result } = setup();
    act(() => h().onPointerMove(pointer(CENTER + 40)));
    act(() => h().onPointerUp(pointer(CENTER + 40)));
    expect(result.current.pos.get()).toBe(0);
  });

  it('stays put with a single book', () => {
    const { h, tap, result, setCurrentIndex } = setup({ total: 1 });
    tap(CENTER + GAP);
    act(() => h().onPointerDown(pointer(CENTER)));
    act(() => h().onPointerMove(pointer(CENTER - 80)));
    expect(result.current.pos.get()).toBe(0);
    expect(setCurrentIndex).not.toHaveBeenCalledWith(1);
  });

  it('goes the short way round when the index changes from outside', () => {
    const { result, rerender } = setup();
    rerender({ currentIndex: 4 });
    expect(result.current.pos.get()).toBe(-1);
    rerender({ currentIndex: 4 });
    expect(animate).toHaveBeenCalledTimes(1);
  });
});
