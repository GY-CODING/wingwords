import { act, render, screen } from '@testing-library/react';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import { SortableBooksGrid } from './SortableBooksGrid';

type DndProps = {
  onDragStart: (e: DragStartEvent) => void;
  onDragEnd: (e: DragEndEvent) => void;
};
let dnd: DndProps;

jest.mock('@dnd-kit/core', () => ({
  ...jest.requireActual('@dnd-kit/core'),
  DndContext: (props: DndProps & { children: React.ReactNode }) => {
    dnd = props;
    return <>{props.children}</>;
  },
  DragOverlay: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="overlay">{children}</div>
  ),
}));
jest.mock('../BookGridCard/BookGridCard', () => ({
  BookGridCard: ({ item }: { item: { id: string } }) => <div>{item.id}</div>,
}));
jest.mock('../DragOverlayCard/DragOverlayCard', () => ({
  DragOverlayCard: ({
    item,
    width,
  }: {
    item: { id: string };
    width: number;
  }) => <span>{`dragging ${item.id} at ${width}`}</span>,
}));

const items = ['a', 'b', 'c'].map((id) => ({ id }) as never);
const active = (id: string, width?: number) =>
  ({ id, rect: { current: { initial: width ? { width } : null } } }) as never;

function renderGrid() {
  const onReorder = jest.fn();
  render(
    <SortableBooksGrid
      items={items}
      canEdit
      onReorder={onReorder}
      onRemove={jest.fn()}
    />
  );
  return onReorder;
}

describe('SortableBooksGrid', () => {
  it('shows the dragged book in the overlay at its own width', () => {
    renderGrid();
    act(() => dnd.onDragStart({ active: active('b', 240) } as never));
    expect(screen.getByTestId('overlay')).toHaveTextContent(
      'dragging b at 240'
    );
  });

  it('keeps the default overlay width when the card has none', () => {
    renderGrid();
    act(() => dnd.onDragStart({ active: active('a') } as never));
    expect(screen.getByTestId('overlay')).toHaveTextContent(
      'dragging a at 180'
    );
  });

  it('sends the new order when a book is dropped on another', () => {
    const onReorder = renderGrid();
    act(() => dnd.onDragStart({ active: active('a') } as never));
    act(() =>
      dnd.onDragEnd({ active: active('a'), over: { id: 'c' } } as never)
    );
    expect(onReorder).toHaveBeenCalledWith(['b', 'c', 'a']);
    expect(screen.getByTestId('overlay').textContent).toBe('');
  });

  it('does nothing when dropped outside or on itself', () => {
    const onReorder = renderGrid();
    act(() => dnd.onDragEnd({ active: active('a'), over: null } as never));
    act(() =>
      dnd.onDragEnd({ active: active('a'), over: { id: 'a' } } as never)
    );
    expect(onReorder).not.toHaveBeenCalled();
  });
});
