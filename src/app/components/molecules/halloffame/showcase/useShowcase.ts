'use client';
import {
  animate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
} from 'framer-motion';
import React from 'react';
import { SPRING, indexAt, wrap } from './showcaseMath';

interface Drag {
  x: number;
  lastX: number;
  t: number;
  v: number;
  start: number;
  moved: boolean;
  center: number;
}

interface UseShowcaseArgs {
  total: number;
  /** Width of the cover in the middle, in px: one book of drag. */
  gap: number;
  currentIndex: number;
  setCurrentIndex: (i: number) => void;
  onOpen: (index: number) => void;
}

/**
 * The showcase's motion: the books follow the pointer, glide on with the
 * release speed and settle on the nearest one. `pos` is fractional and
 * unbounded (it keeps counting round the loop).
 */
export function useShowcase({
  total,
  gap,
  currentIndex,
  setCurrentIndex,
  onOpen,
}: UseShowcaseArgs) {
  const still = useReducedMotion() ?? false;
  const pos = useMotionValue(currentIndex);
  const spin = useMotionValue(0);
  const [shown, setShown] = React.useState(currentIndex);
  const [frac, setFrac] = React.useState(0);
  const drag = React.useRef<Drag | null>(null);

  useMotionValueEvent(pos, 'change', (p) => {
    setShown(indexAt(p, total));
    setFrac(Math.abs(p - Math.round(p)));
  });

  const settle = React.useCallback(
    (target: number, velocity = 0) => {
      const done = () => setCurrentIndex(indexAt(target, total));
      if (still) {
        pos.set(target);
        done();
        return;
      }
      animate(pos, target, { ...SPRING, velocity, onComplete: done });
    },
    [pos, still, total, setCurrentIndex]
  );

  // A dot or the parent changed the book: go there the shortest way round.
  React.useEffect(() => {
    const p = pos.get();
    if (indexAt(p, total) === currentIndex) return;
    settle(Math.round(p) + wrap(currentIndex - p, total));
  }, [currentIndex, total, pos, settle]);

  const step = (k: number) => settle(Math.round(pos.get()) + k);

  const open = () => {
    const i = indexAt(pos.get(), total);
    if (still) {
      onOpen(i);
      return;
    }
    spin.set(0);
    animate(spin, 360, { duration: 0.8, ease: [0.3, 0, 0.2, 1] });
    globalThis.setTimeout(() => onOpen(i), 500);
  };

  const release = (e: React.PointerEvent<HTMLElement>) => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (!d.moved) {
      const offset = (e.clientX - d.center) / gap;
      if (Math.abs(offset) < 0.5) open();
      else if (total > 1)
        step(Math.sign(offset) * (Math.abs(offset) > 1.5 ? 2 : 1));
      return;
    }
    const speed = (d.v * 1000) / gap; // books per second
    const fling = Math.max(-2, Math.min(2, -speed * 0.22));
    settle(Math.round(pos.get() + fling), -speed);
  };

  const handlers = {
    onPointerDown: (e: React.PointerEvent<HTMLElement>) => {
      pos.stop();
      const rect = e.currentTarget.getBoundingClientRect();
      drag.current = {
        x: e.clientX,
        lastX: e.clientX,
        t: performance.now(),
        v: 0,
        start: pos.get(),
        moved: false,
        center: rect.left + rect.width / 2,
      };
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
      const d = drag.current;
      if (!d) return;
      const dx = e.clientX - d.x;
      if (Math.abs(dx) > 5) d.moved = true;
      const now = performance.now();
      const dt = Math.max(8, now - d.t);
      // Smoothed, so one jittery last event doesn't decide the fling
      d.v = 0.75 * ((e.clientX - d.lastX) / dt) + 0.25 * d.v;
      d.t = now;
      d.lastX = e.clientX;
      if (total > 1) pos.set(d.start - dx / gap);
    },
    onPointerUp: release,
    onPointerCancel: release,
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        step(e.key === 'ArrowRight' ? 1 : -1);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        open();
      }
    },
  };

  return { pos, spin, still, shown, frac, step, handlers };
}
