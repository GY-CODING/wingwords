'use client';

import React, { useMemo } from 'react';
import { Box } from '@mui/material';
import Link from 'next/link';
import { cardSx, GLOW_ON, WW } from '@/app/components/ww/tokens';
import { WwRing } from '@/app/components/ww/WwRing';
import { DEFAULT_COVER_IMAGE } from '@/utils/constants/constants';
import { BookList, EListVisibility } from '@/domain/list.model';
import { sortBooksByOrder } from '@/mapper/list.mapper';
import { ListVisibilityBadge } from '@/app/components/atoms/ListVisibilityBadge';
import { useHardcoverBatch } from '@/hooks/books/useHardcoverBatch';
import { useAppSelector } from '@/store/hooks';
import HardcoverBook, { BookHelpers } from '@/domain/HardcoverBook';
import { useTranslation } from '@/hooks/useTranslation';
import { ListCoverSpread, SPREAD_COVERS } from './ListCoverSpread';
import { listReadStats } from '@/utils/lists/listReadStats';

interface ListCardProps {
  list: BookList;
  href: string;
  /** Owner only: renders the visibility badge as a toggle. */
  onVisibilityChange?: (list: BookList, visibility: EListVisibility) => void;
}

export const ListCard: React.FC<ListCardProps> = ({
  list,
  href,
  onVisibilityChange,
}) => {
  const { t } = useTranslation();

  const previewBooks = useMemo(
    () => sortBooksByOrder(list.books).slice(0, SPREAD_COVERS),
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

  return (
    <Box
      className="list-card"
      sx={{
        position: 'relative',
        width: '100%',
        height: '100%',
        // The covers stand half out of the card, on its right.
        pr: { xs: '10%', sm: '13%' },
        boxSizing: 'border-box',
        containerType: 'inline-size',
        fontFamily: WW.serif,
        color: WW.soft,
        '&:hover, &:focus-within': { zIndex: 2 },
        '&:hover .list-card-face': { boxShadow: GLOW_ON },
      }}
    >
      <Box
        className="list-card-face"
        sx={{
          ...cardSx,
          height: '100%',
          minHeight: { xs: 172, sm: '37cqw' },
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          p: { xs: 2, sm: 3.5 },
          pr: { xs: '22cqw', sm: '33cqw' },
          transition: 'box-shadow .3s',
        }}
      >
        <Box
          component={Link}
          href={href}
          draggable={false}
          sx={{
            color: WW.ink,
            fontSize: { xs: 20, sm: 27 },
            fontWeight: 600,
            // The box cuts what overflows: room for the tails of g and j.
            lineHeight: 1.25,
            letterSpacing: '-.01em',
            textDecoration: 'none',
            overflowWrap: 'anywhere',
            display: '-webkit-box',
            WebkitLineClamp: 2,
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
              outlineOffset: '2px',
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
              WebkitLineClamp: { xs: 1, sm: 2 },
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
            }}
          >
            {list.description}
          </Box>
        )}
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 1.25,
            mt: 'auto',
            pt: 2,
          }}
        >
          <WwRing
            size={54}
            ratio={readPercent / 100}
            text={String(readPercent)}
            label={`${readPercent} %`}
          />
          <Box component="span" sx={{ fontSize: 16, color: WW.ink, mr: 0.5 }}>
            {list.books.length === 0
              ? t('lists.card.books.plural', { count: 0 })
              : t('lists.card.read', {
                  done: readCount,
                  total: list.books.length,
                })}
          </Box>
          {onVisibilityChange && (
            <Box sx={{ position: 'relative', zIndex: 11 }}>
              <ListVisibilityBadge
                visibility={list.visibility}
                onToggle={(next) => onVisibilityChange(list, next)}
              />
            </Box>
          )}
        </Box>
      </Box>
      <ListCoverSpread coverUrls={coverUrls} />
    </Box>
  );
};
