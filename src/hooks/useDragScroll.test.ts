import { fireEvent, renderHook } from '@testing-library/react';
import { useDragScroll } from './useDragScroll';

// jsdom has no PointerEvent: a mouse event with the type on it is enough.
const pointer = (type: string, clientX: number, pointerType = 'mouse') =>
  Object.assign(
    new MouseEvent(type, { bubbles: true, cancelable: true, clientX }),
    { pointerType }
  );

function setup() {
  const el = document.createElement('div');
  document.body.append(el);
  el.scrollLeft = 100;
  const hook = renderHook(() => useDragScroll({ current: el }));
  return { el, ...hook };
}

describe('useDragScroll', () => {
  it('scrolls with the mouse and swallows the click that ends the drag', () => {
    const { el, rerender } = setup();
    fireEvent(el, pointer('pointerdown', 50));
    fireEvent(window, pointer('pointermove', 48));
    expect(el.scrollLeft).toBe(100);
    rerender();
    fireEvent(window, pointer('pointermove', 20));
    expect(el.scrollLeft).toBe(130);
    expect(el.dataset.dragging).toBe('');
    fireEvent(window, pointer('pointerup', 20));
    expect(el.dataset.dragging).toBeUndefined();
    expect(fireEvent.click(el)).toBe(false);
    expect(fireEvent.click(el)).toBe(true);
  });

  it('leaves touch and plain moves alone', () => {
    const { el, unmount } = setup();
    fireEvent(el, pointer('pointerdown', 50, 'touch'));
    fireEvent(window, pointer('pointermove', 0));
    expect(el.scrollLeft).toBe(100);
    unmount();
    fireEvent(el, pointer('pointerdown', 50));
    fireEvent(window, pointer('pointermove', 0));
    expect(el.scrollLeft).toBe(100);
  });

  it('does nothing without an element', () => {
    expect(() =>
      renderHook(() => useDragScroll({ current: null }))
    ).not.toThrow();
  });
});
