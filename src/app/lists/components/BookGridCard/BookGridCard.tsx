'use client';

import React from 'react';
import {
  Box,
  Chip,
  IconButton,
  Skeleton,
  Tooltip,
  Typography,
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import Image from 'next/image';
import Link from 'next/link';
import { lora } from '@/utils/fonts/fonts';
import { useTranslation } from '@/hooks/useTranslation';
import { useStatusConfig } from '../../hooks/useStatusConfig';
import { EnrichedItem } from '../listDetail.types';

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
  const STATUS_CONFIG = useStatusConfig();
  const statusInfo = item.status ? STATUS_CONFIG[item.status] : null;

  // While Hardcover enrichment is pending, show a placeholder skeleton
  if (item.isEnriching) {
    return (
      <Box
        ref={setNodeRef}
        style={{ transform: CSS.Transform.toString(transform), transition }}
        {...(canEdit ? { ...attributes, ...listeners } : {})}
        sx={{
          borderRadius: '16px',
          overflow: 'hidden',
          border: '1px solid rgba(255,255,255,0.06)',
          background: 'rgba(255,255,255,0.03)',
        }}
      >
        <Skeleton
          variant="rectangular"
          sx={{ paddingTop: '150%', bgcolor: 'rgba(255,255,255,0.07)' }}
        />
        <Box
          sx={{
            p: '14px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            background: 'rgba(255,255,255,0.02)',
          }}
        >
          <Skeleton
            variant="text"
            width="75%"
            height={16}
            sx={{ bgcolor: 'rgba(255,255,255,0.06)' }}
          />
          <Skeleton
            variant="text"
            width="50%"
            height={12}
            sx={{ bgcolor: 'rgba(255,255,255,0.04)' }}
          />
        </Box>
      </Box>
    );
  }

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
        display: 'flex',
        flexDirection: 'column',
        borderRadius: '16px',
        overflow: 'hidden',
        border: '1px solid rgba(255,255,255,0.06)',
        background: 'rgba(255,255,255,0.03)',
        boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
        cursor: canEdit ? 'grab' : 'default',
        transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
        '&:hover': {
          borderColor: 'rgba(168,85,247,0.4)',
          boxShadow: '0 4px 20px rgba(0,0,0,0.35)',
        },
        '&:hover .card-remove': { opacity: 1 },
        '&:active': { cursor: canEdit ? 'grabbing' : 'default' },
      }}
    >
      {/* Status badge */}
      {statusInfo && (
        <Box sx={{ position: 'absolute', top: 8, right: 8, zIndex: 3 }}>
          <Chip
            label={statusInfo.label}
            size="small"
            sx={{
              height: 22,
              background: statusInfo.bg,
              color: '#fff',
              fontFamily: lora.style.fontFamily,
              fontWeight: 700,
              fontSize: '0.65rem',
              letterSpacing: '0.05em',
              border: `1px solid ${statusInfo.color}`,
              '& .MuiChip-label': { px: 1.25 },
            }}
          />
        </Box>
      )}

      {/* Remove button */}
      {canEdit && (
        <Box
          className="card-remove"
          onPointerDown={(e) => e.stopPropagation()}
          sx={{
            position: 'absolute',
            top: 8,
            left: 8,
            zIndex: 3,
            opacity: 0,
            transition: 'opacity 0.12s ease',
          }}
        >
          <Tooltip title={t('lists.detail.remove')} placement="top">
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onRemove(item.id);
              }}
              sx={{
                background: 'rgba(0,0,0,0.6)',
                backdropFilter: 'blur(4px)',
                color: 'rgba(255,255,255,0.7)',
                width: 26,
                height: 26,
                '&:hover': { background: 'rgba(239,68,68,0.9)', color: '#fff' },
              }}
            >
              <DeleteOutlineIcon sx={{ fontSize: 14 }} />
            </IconButton>
          </Tooltip>
        </Box>
      )}

      {/* Cover */}
      <Box
        component={Link}
        href={`/books/${item.id}`}
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => isDragging && e.preventDefault()}
        sx={{
          display: 'block',
          position: 'relative',
          width: '100%',
          paddingTop: '150%',
          overflow: 'hidden',
          flexShrink: 0,
        }}
      >
        <Image
          src={item.coverUrl}
          alt={item.title}
          fill
          style={{ objectFit: 'cover' }}
          sizes="(max-width:600px) 50vw, (max-width:900px) 33vw, 20vw"
          unoptimized
        />
      </Box>

      {/* Info */}
      <Box
        sx={{
          p: '14px 16px',
          display: 'flex',
          flexDirection: 'column',
          gap: '6px',
          flex: 1,
          background:
            'linear-gradient(to bottom, rgba(0,0,0,0.15) 0%, transparent 100%)',
        }}
      >
        <Tooltip title={item.title} arrow placement="top">
          <Typography
            sx={{
              fontFamily: lora.style.fontFamily,
              fontWeight: 800,
              fontSize: '0.95rem',
              color: '#fff',
              lineHeight: 1.3,
              letterSpacing: '.04rem',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {item.title || item.id}
          </Typography>
        </Tooltip>

        {item.authorName && (
          <Typography
            sx={{
              fontFamily: lora.style.fontFamily,
              fontSize: '0.8rem',
              fontWeight: 500,
              color: 'rgba(255,255,255,0.6)',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {item.authorName}
          </Typography>
        )}

        {item.seriesName && (
          <Chip
            label={item.seriesName}
            size="small"
            sx={{
              alignSelf: 'flex-start',
              mt: 0.5,
              height: 22,
              fontFamily: lora.style.fontFamily,
              fontSize: '0.65rem',
              fontWeight: 600,
              background: 'rgba(168,85,247,0.12)',
              color: '#c084fc',
              border: '1px solid rgba(168,85,247,0.28)',
              '& .MuiChip-label': { px: 1.25 },
            }}
          />
        )}
      </Box>
    </Box>
  );
};
