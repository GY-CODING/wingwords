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
  arrayMove,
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
  onReorder: (orderedIds: string[]) => void;
  onVisibilityChange: (list: BookList, visibility: EListVisibility) => void;
}

export const LIST_CARD_WIDTH = ['100%', '100%', 'calc(50% - 8px)'];

export function SortableListsGrid({
  lists,
  getHref,
  onReorder,
  onVisibilityChange,
}: SortableListsGridProps) {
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
    onReorder(
      arrayMove(
        ids,
        ids.indexOf(active.id as string),
        ids.indexOf(over.id as string)
      )
    );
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
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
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
}: SortableListCardProps) {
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
        if (isDraggingRef.current) event.stopPropagation();
      }}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      sx={{
        width: LIST_CARD_WIDTH,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        zIndex: isDragging ? 2 : 'auto',
        opacity: isDragging ? 0.85 : 1,
        cursor: isDragging ? 'grabbing' : 'grab',
        borderRadius: '18px',
        outline: 'none',
        '&:focus-visible': { boxShadow: '0 0 0 2px rgba(168,85,247,0.7)' },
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
