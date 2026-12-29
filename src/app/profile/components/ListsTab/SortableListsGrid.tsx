'use client';

import React, { useRef } from 'react';
import { Box } from '@mui/material';
import {
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { BookList, EListVisibility } from '@/domain/list.model';
import { ListCard } from '../ListCard/ListCard';

interface SortableListsGridProps {
  lists: BookList[];
  getHref: (list: BookList) => string;
  onReorder: (listId: string, toIndex: number) => void;
  onVisibilityChange: (list: BookList, visibility: EListVisibility) => void;
}

/** One card per row on phones, two from md, three on big and ultrawide screens. */
export const LIST_CARD_SX = {
  width: { xs: '100%', md: 'calc(50% - 12px)' },
  '@media (orientation: landscape) and (min-width: 2200px)': {
    width: 'calc((100% - 48px) / 3)',
  },
} as const;

export function SortableListsGrid({
  lists,
  getHref,
  onReorder,
  onVisibilityChange,
}: Readonly<SortableListsGridProps>) {
  const ids = lists.map((list) => list.id as string);
  // The click that ends a drag must not open the list.
  const isDraggingRef = useRef(false);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
    // A delay keeps vertical scrolling and taps working on touch screens.
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 6 },
    }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setTimeout(() => {
      isDraggingRef.current = false;
    });
    if (!over || active.id === over.id) return;
    onReorder(active.id as string, ids.indexOf(over.id as string));
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragStart={() => {
        isDraggingRef.current = true;
      }}
      onDragEnd={handleDragEnd}
      onDragCancel={() => {
        isDraggingRef.current = false;
      }}
    >
      <SortableContext items={ids} strategy={rectSortingStrategy}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
          {lists.map((list) => (
            <SortableListCard
              key={list.id}
              list={list}
              href={getHref(list)}
              isDraggingRef={isDraggingRef}
              onVisibilityChange={onVisibilityChange}
            />
          ))}
        </Box>
      </SortableContext>
    </DndContext>
  );
}

interface SortableListCardProps {
  list: BookList;
  href: string;
  isDraggingRef: React.RefObject<boolean>;
  onVisibilityChange: (list: BookList, visibility: EListVisibility) => void;
}

function SortableListCard({
  list,
  href,
  isDraggingRef,
  onVisibilityChange,
}: Readonly<SortableListCardProps>) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: list.id });

  return (
    <Box
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onClickCapture={(event) => {
        if (!isDraggingRef.current) return;
        event.preventDefault();
        event.stopPropagation();
      }}
      style={{
        transform: [
          CSS.Transform.toString(transform),
          isDragging && 'scale(1.02)',
        ]
          .filter(Boolean)
          .join(' '),
        transition,
      }}
      sx={{
        ...LIST_CARD_SX,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        zIndex: isDragging ? 2 : 'auto',
        opacity: isDragging ? 0.85 : 1,
        cursor: isDragging ? 'grabbing' : 'grab',
        // Long press starts the drag on touch: without this the browser opens
        // its own menu or selects text first and the card never moves.
        WebkitTouchCallout: 'none',
        WebkitUserSelect: 'none',
        userSelect: 'none',
        WebkitTapHighlightColor: 'transparent',
        '& img': { WebkitUserDrag: 'none', pointerEvents: 'none' },
        // The lifted card shows the drag has started.
        boxShadow: isDragging ? '0 12px 32px rgba(0,0,0,0.5)' : 'none',
        borderRadius: '24px',
        outline: 'none',
        '&:focus-visible': { boxShadow: '0 0 0 2px #C084FC' },
      }}
    >
      <ListCard
        list={list}
        href={href}
        onVisibilityChange={onVisibilityChange}
      />
    </Box>
  );
}
