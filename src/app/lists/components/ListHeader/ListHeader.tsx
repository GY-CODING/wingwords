'use client';

import { ListVisibilityBadge } from '@/app/components/atoms/ListVisibilityBadge';
import { WwButton } from '@/app/components/ww/WwButton';
import { displaySx, WW } from '@/app/components/ww/tokens';
import { ListCoverFan } from '@/app/profile/components/ListCard/ListCoverFan';
import { BookList, EListVisibility } from '@/domain/list.model';
import { useTranslation } from '@/hooks/useTranslation';
import { Box } from '@mui/material';
import React from 'react';

interface ListHeaderProps {
  list: BookList;
  coverUrls: string[];
  readCount: number;
  readPercent: number;
  onToggleVisibility?: (next: EListVisibility) => void;
  onEdit?: () => void;
  children?: React.ReactNode;
}

/** Name, how much of it is read and the first covers, with the actions below. */
export const ListHeader: React.FC<ListHeaderProps> = ({
  list,
  coverUrls,
  readCount,
  readPercent,
  onToggleVisibility,
  onEdit,
  children,
}) => {
  const { t } = useTranslation();
  const total = list.books.length;
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0,1fr)',
          md: 'minmax(0,1.3fr) minmax(0,1fr)',
        },
        gap: { xs: 2, md: 6 },
        alignItems: 'center',
        fontFamily: WW.serif,
        color: WW.soft,
      }}
    >
      <Box sx={{ minWidth: 0 }}>
        <Box
          component="h1"
          sx={{
            ...displaySx,
            fontSize: { xs: 40, md: 'clamp(48px, 5.4vw, 76px)' },
            overflowWrap: 'anywhere',
            textWrap: 'balance',
          }}
        >
          {list.name}
        </Box>
        {list.description && (
          <Box
            component="p"
            sx={{
              m: '16px 0 0',
              maxWidth: 620,
              fontSize: { xs: 18, md: 21 },
              lineHeight: 1.5,
            }}
          >
            {list.description}
          </Box>
        )}
        {total > 0 && (
          <Box sx={{ mt: 3, maxWidth: 420 }}>
            <Box sx={{ fontSize: 17, color: WW.ink, mb: 1 }}>
              {t('lists.card.read', { done: readCount, total })}
            </Box>
            <Box
              role="progressbar"
              aria-label={list.name}
              aria-valuenow={readPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              sx={{
                height: 10,
                borderRadius: '5px',
                background: WW.track,
                overflow: 'hidden',
              }}
            >
              <Box
                sx={{
                  width: `${readPercent}%`,
                  height: '100%',
                  borderRadius: '5px',
                  background: WW.purple,
                }}
              />
            </Box>
          </Box>
        )}
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 1.25,
            mt: 3.5,
          }}
        >
          {children}
          {onEdit && (
            <WwButton variant="outline" size="sm" onClick={onEdit}>
              {t('lists.detail.edit-meta')}
            </WwButton>
          )}
          {onToggleVisibility && (
            <ListVisibilityBadge
              visibility={list.visibility}
              onToggle={onToggleVisibility}
            />
          )}
        </Box>
      </Box>
      {coverUrls.length > 0 && (
        <Box className="list-card" sx={{ height: { xs: 240, md: 380 } }}>
          <ListCoverFan coverUrls={coverUrls} />
        </Box>
      )}
    </Box>
  );
};
