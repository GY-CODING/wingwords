'use client';

import { WwCover } from '@/app/components/ww/WwCover';
import { WW } from '@/app/components/ww/tokens';
import { IconButton } from '@/app/profile/components/Library/IconButton';
import { useTranslation } from '@/hooks/useTranslation';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Box, Skeleton } from '@mui/material';
import Link from 'next/link';
import React from 'react';
import { EnrichedItem } from '../listDetail.types';
import { ListBookInfo } from './ListBookInfo';

interface BookGridCardProps {
  item: EnrichedItem;
  canEdit: boolean;
  onRemove: (id: string) => void;
}

export const BookGridCard: React.FC<BookGridCardProps> = ({
  item,
  canEdit,
  onRemove,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id });
  const { t } = useTranslation();

  return (
    <Box
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.3 : 1,
      }}
      {...(canEdit ? { ...attributes, ...listeners } : {})}
      sx={{
        position: 'relative',
        minWidth: 0,
        borderRadius: '6px',
        cursor: canEdit ? 'grab' : 'default',
        '&:active': { cursor: canEdit ? 'grabbing' : 'default' },
        '&:focus-visible': {
          outline: `2px solid ${WW.lilac}`,
          outlineOffset: '6px',
        },
        // Always there on touch, where nothing can be hovered.
        '@media (hover:hover) and (pointer:fine)': {
          '& .card-remove': { opacity: 0, transition: 'opacity .15s' },
          '&:hover .card-remove, &:focus-within .card-remove': { opacity: 1 },
        },
      }}
    >
      {item.isEnriching ? (
        <Skeleton
          variant="rounded"
          sx={{
            height: 'auto',
            aspectRatio: '2 / 3',
            borderRadius: '6px',
            bgcolor: WW.surface,
          }}
        />
      ) : (
        <>
          <Box
            component={Link}
            href={`/books/${item.id}`}
            draggable={false}
            onClick={(e: React.MouseEvent) => isDragging && e.preventDefault()}
            sx={{
              display: 'block',
              color: 'inherit',
              textDecoration: 'none',
              borderRadius: '6px',
              '&:focus-visible': {
                outline: `2px solid ${WW.lilac}`,
                outlineOffset: '4px',
              },
            }}
          >
            <Box sx={{ boxShadow: '0 18px 36px -8px rgba(0,0,0,.7)' }}>
              <WwCover src={item.coverUrl} title={item.title} width="100%" />
            </Box>
            <ListBookInfo item={item} />
          </Box>
          {canEdit && (
            <Box
              className="card-remove"
              onPointerDown={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
              sx={{ position: 'absolute', top: 8, right: 8 }}
            >
              <IconButton
                icon="close"
                label={`${t('lists.detail.remove')}: ${item.title}`}
                onClick={() => onRemove(item.id)}
              />
            </Box>
          )}
        </>
      )}
    </Box>
  );
};
