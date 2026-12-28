import { act, fireEvent, render, screen } from '@testing-library/react';
import { useSortable } from '@dnd-kit/sortable';
import type { DragEndEvent } from '@dnd-kit/core';
import { SortableListsGrid } from './SortableListsGrid';

type DndProps = {
  onDragStart: () => void;
  onDragEnd: (e: DragEndEvent) => void;
  onDragCancel: () => void;
};
let dnd: DndProps;

jest.mock('@dnd-kit/core', () => ({
  ...jest.requireActual('@dnd-kit/core'),
  DndContext: (props: DndProps & { children: React.ReactNode }) => {
    dnd = props;
    return <>{props.children}</>;
  },
}));
jest.mock('@dnd-kit/sortable', () => ({
  ...jest.requireActual('@dnd-kit/sortable'),
  useSortable: jest.fn(),
}));
jest.mock('../ListCard/ListCard', () => ({
  ListCard: ({ list, href }: { list: { name: string }; href: string }) => (
    <a href={href}>{list.name}</a>
  ),
}));

const lists = ['a', 'b', 'c'].map(
  (id) => ({ id, name: `List ${id}` }) as never
);

function renderGrid(isDragging = false) {
  (useSortable as jest.Mock).mockReturnValue({
    attributes: {},
    listeners: {},
    setNodeRef: jest.fn(),
    transform: isDragging ? { x: 4, y: 8, scaleX: 1, scaleY: 1 } : null,
    transition: undefined,
    isDragging,
  });
  const onReorder = jest.fn();
  const onOpen = jest.fn();
  render(
    <div onClick={onOpen}>
      <SortableListsGrid
        lists={lists}
        getHref={(list) => `/lists/${list.id}`}
        onReorder={onReorder}
        onVisibilityChange={jest.fn()}
      />
    </div>
  );
  return { onReorder, onOpen };
}

describe('SortableListsGrid', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('moves a list to the index it was dropped on', () => {
    const { onReorder } = renderGrid();
    expect(screen.getByText('List b').closest('a')).toHaveAttribute(
      'href',
      '/lists/b'
    );
    act(() =>
      dnd.onDragEnd({ active: { id: 'c' }, over: { id: 'a' } } as never)
    );
    expect(onReorder).toHaveBeenCalledWith('c', 0);
  });

  it('ignores a drop outside or on itself', () => {
    const { onReorder } = renderGrid();
    act(() => dnd.onDragEnd({ active: { id: 'a' }, over: null } as never));
    act(() =>
      dnd.onDragEnd({ active: { id: 'a' }, over: { id: 'a' } } as never)
    );
    expect(onReorder).not.toHaveBeenCalled();
  });

  it('swallows the click that ends a drag, then lets clicks through', () => {
    const { onOpen } = renderGrid();
    act(() => dnd.onDragStart());
    fireEvent.click(screen.getByText('List a'));
    expect(onOpen).not.toHaveBeenCalled();

    act(() => dnd.onDragEnd({ active: { id: 'a' }, over: null } as never));
    act(() => jest.runAllTimers());
    fireEvent.click(screen.getByText('List a'));
    expect(onOpen).toHaveBeenCalledTimes(1);

    act(() => dnd.onDragStart());
    act(() => dnd.onDragCancel());
    fireEvent.click(screen.getByText('List a'));
    expect(onOpen).toHaveBeenCalledTimes(2);
  });

  it('lifts the card being dragged', () => {
    renderGrid(true);
    const card = screen.getByText('List a').parentElement as HTMLElement;
    expect(card.style.transform).toContain('scale(1.02)');
    expect(card.style.transform).toContain('translate3d(4px, 8px, 0)');
  });
});
