'use client';

import React, { useMemo } from 'react';
import { Box } from '@mui/material';
import Link from 'next/link';
import { WW } from '@/app/components/ww/tokens';
import { luminance, parseHex, shade } from '@/utils/three/color';
import { DEFAULT_COVER_IMAGE } from '@/utils/constants/constants';
import { BookList, EListVisibility } from '@/domain/list.model';
import { sortBooksByOrder } from '@/mapper/list.mapper';
import { ListVisibilityBadge } from '@/app/components/atoms/ListVisibilityBadge';
import { useHardcoverBatch } from '@/hooks/books/useHardcoverBatch';
import { useAppSelector } from '@/store/hooks';
import HardcoverBook, { BookHelpers } from '@/domain/HardcoverBook';
import { useTranslation } from '@/hooks/useTranslation';
import { ListCoverFan } from './ListCoverFan';
import { listReadStats } from '@/utils/lists/listReadStats';

interface ListCardProps {
  list: BookList;
  href: string;
  /** Owner only: renders the visibility badge as a toggle. */
  onVisibilityChange?: (list: BookList, visibility: EListVisibility) => void;
}

const MAX_COVERS = 5;

export const ListCard: React.FC<ListCardProps> = ({
  list,
  href,
  onVisibilityChange,
}) => {
  const { t } = useTranslation();

  // Covers for the fan
  const previewBooks = useMemo(
    () => sortBooksByOrder(list.books).slice(0, MAX_COVERS),
    [list.books]
  );
  const previewIds = useMemo(
    () => previewBooks.map((b) => b.id),
    [previewBooks]
  );
  const { data: hardcoverBooks } = useHardcoverBatch(previewIds);

  // Read-only: the store holds the library of the profile on screen (useProfilePage
  // loads it). Calling useLibrary(viewer) here fought with useLibrary(friend) over
  // the same slot and looped forever on a friend's lists.
  const userMergedBooks = useAppSelector((s) => s.library.books);

  // Build cover map from raw Hardcover data
  const hardcoverCoverMap = useMemo(() => {
    const map = new Map<string, string>();
    hardcoverBooks?.forEach((book: HardcoverBook) => {
      map.set(String(book.id), BookHelpers.getDisplayCoverUrl(book));
    });
    return map;
  }, [hardcoverBooks]);

  // Override with user's selected edition covers (SWR-cached from profile)
  const userCoverMap = useMemo(() => {
    const map = new Map<string, string>();
    userMergedBooks?.forEach((book) => {
      map.set(String(book.id), BookHelpers.getDisplayCoverUrl(book));
    });
    return map;
  }, [userMergedBooks]);

  const coverUrls = previewBooks.map(
    (b) =>
      userCoverMap.get(b.id) ??
      hardcoverCoverMap.get(b.id) ??
      b.coverUrl ??
      DEFAULT_COVER_IMAGE
  );

  const { readCount, readPercent } = useMemo(
    () =>
      listReadStats(
        userMergedBooks,
        list.books.map((b) => b.id)
      ),
    [userMergedBooks, list.books]
  );

  const tint = coverUrls.length
    ? shade(
        parseHex(
          (hardcoverBooks ?? []).find(
            (b: HardcoverBook) => String(b.id) === previewIds[0]
          )?.cover?.color,
          WW.raised
        ),
        -0.62
      )
    : WW.surface;
  // A black cover would leave the card without an edge.
  const color = luminance(tint) < 0.012 ? WW.raised : tint;

  return (
    <Box
      className="list-card"
      sx={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: { xs: 190, sm: 250 },
        display: 'grid',
        gridTemplateColumns: 'minmax(0,1fr) minmax(0,1.05fr)',
        borderRadius: '24px',
        overflow: 'hidden',
        background: color,
        fontFamily: WW.serif,
        color: WW.soft,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          minWidth: 0,
          p: { xs: 2, sm: 3.5 },
          pr: { xs: 0, sm: 0 },
        }}
      >
        <Box
          component={Link}
          href={href}
          draggable={false}
          sx={{
            color: WW.ink,
            fontSize: { xs: 20, sm: 28 },
            fontWeight: 600,
            lineHeight: 1.15,
            letterSpacing: '-.01em',
            textDecoration: 'none',
            overflowWrap: 'anywhere',
            display: '-webkit-box',
            WebkitLineClamp: 3,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            '&:focus-visible': { outline: 'none' },
            // The whole card opens the list; the visibility stays above it.
            '&::after': {
              content: '""',
              position: 'absolute',
              inset: 0,
              zIndex: 10,
              borderRadius: '24px',
            },
            '&:focus-visible::after': {
              outline: `2px solid ${WW.lilac}`,
              outlineOffset: '-2px',
            },
          }}
        >
          {list.name}
        </Box>
        {list.description && (
          <Box
            component="p"
            sx={{
              m: '8px 0 0',
              fontSize: 16,
              lineHeight: 1.4,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {list.description}
          </Box>
        )}
        {onVisibilityChange && (
          <Box sx={{ position: 'relative', zIndex: 11, mt: 1.5 }}>
            <ListVisibilityBadge
              visibility={list.visibility}
              onToggle={(next) => onVisibilityChange(list, next)}
            />
          </Box>
        )}
        <Box sx={{ mt: 'auto', pt: 2, width: '100%' }}>
          <Box sx={{ fontSize: 16, color: WW.ink, mb: 1 }}>
            {list.books.length === 0
              ? t('lists.card.books.plural', { count: 0 })
              : t('lists.card.read', {
                  done: readCount,
                  total: list.books.length,
                })}
          </Box>
          <Box
            role="progressbar"
            aria-label={list.name}
            aria-valuenow={readPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            sx={{
              height: 8,
              borderRadius: '4px',
              background: 'rgba(255,255,255,.14)',
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                width: `${readPercent}%`,
                height: '100%',
                borderRadius: '4px',
                background: WW.lilac,
              }}
            />
          </Box>
        </Box>
      </Box>
      <ListCoverFan coverUrls={coverUrls} />
    </Box>
  );
};
