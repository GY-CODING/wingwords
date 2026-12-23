'use client';

import React, { useState } from 'react';
import { Box } from '@mui/material';
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { BookGridCard } from '../BookGridCard/BookGridCard';
import { DragOverlayCard } from '../DragOverlayCard/DragOverlayCard';
import { EnrichedItem } from '../listDetail.types';
import { bigMedia } from '@/utils/layout/bigScreen';

interface SortableBooksGridProps {
  items: EnrichedItem[];
  canEdit: boolean;
  onReorder: (orderedIds: string[]) => void;
  onRemove: (bookId: string) => void;
}

const DEFAULT_OVERLAY_WIDTH = 180;

export function SortableBooksGrid({
  items,
  canEdit,
  onReorder,
  onRemove,
}: SortableBooksGridProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeWidth, setActiveWidth] = useState(DEFAULT_OVERLAY_WIDTH);
  const ids = items.map((i) => i.id);
  const activeItem = items.find((i) => i.id === activeId) ?? null;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleDragStart = ({ active }: DragStartEvent) => {
    setActiveId(active.id as string);
    const width = active.rect.current.initial?.width;
    if (width) setActiveWidth(width);
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveId(null);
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
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={ids} strategy={rectSortingStrategy}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: 'repeat(2,1fr)',
              sm: 'repeat(3,1fr)',
              md: 'repeat(4,1fr)',
              lg: 'repeat(5,1fr)',
            },
            [bigMedia(1700)]: { gridTemplateColumns: 'repeat(7,1fr)' },
            gap: 1.5,
          }}
        >
          {items.map((item) => (
            <BookGridCard
              key={item.id}
              item={item}
              canEdit={canEdit}
              onRemove={onRemove}
            />
          ))}
        </Box>
      </SortableContext>

      <DragOverlay dropAnimation={null}>
        {activeItem && (
          <DragOverlayCard item={activeItem} width={activeWidth} />
        )}
      </DragOverlay>
    </DndContext>
  );
}
