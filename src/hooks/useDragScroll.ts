import { RefObject, useEffect, useRef } from 'react';

const THRESHOLD = 5;

/**
 * Drags a horizontal scroller with the mouse. Touch keeps the browser's own
 * scrolling, and the click that ends a drag doesn't open what is under it.
 */
export function useDragScroll(ref: RefObject<HTMLElement | null>): void {
  // Kept outside the effect: a render in the middle of a drag must not end it.
  const drag = useRef<{ x: number; left: number } | null>(null);
  const moved = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      drag.current = { x: e.clientX, left: el.scrollLeft };
      moved.current = false;
    };
    const onMove = (e: PointerEvent) => {
      if (!drag.current) return;
      const dx = e.clientX - drag.current.x;
      if (!moved.current && Math.abs(dx) < THRESHOLD) return;
      moved.current = true;
      el.dataset.dragging = '';
      el.scrollLeft = drag.current.left - dx;
    };
    const onUp = () => {
      drag.current = null;
      delete el.dataset.dragging;
    };
    const onClick = (e: MouseEvent) => {
      if (!moved.current) return;
      moved.current = false;
      e.preventDefault();
      e.stopPropagation();
    };

    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    el.addEventListener('click', onClick, true);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      el.removeEventListener('click', onClick, true);
    };
    // The scroller only exists once there are readings.
  });
}
