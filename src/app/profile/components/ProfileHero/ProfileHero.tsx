'use client';

import { ShelfBone } from '@/app/components/ww/skeletons/ShelfBone';
import { PAGE_MAX, PAGE_X, WW, WW_STATUS } from '@/app/components/ww/tokens';
import { UserProfileBook } from '@/domain/user.model';
import { useLazyScene } from '@/hooks/three/useLazyScene';
import { useTranslation } from '@/hooks/useTranslation';
import type { ShelfScene } from '@/lib/three/shelfScene';
import { toSceneBook } from '@/utils/three/sceneBooks';
import { EBookStatus } from '@gycoding/nebula';
import { Box } from '@mui/material';
import React, { useEffect, useMemo, useState } from 'react';
import type {
  ProfileEditProps,
  ProfileVisitorProps,
} from '../ProfileLayout/ProfileLayout';
import { countByStatus } from '../../utils/readingStats';
import type {
  ProfileFilterOptions,
  ProfileUser,
} from '../../utils/profileTypes';
import type { LibraryIconName } from '../Library/icons';
import { bookFacts } from '../Library/bookFacts';
import { ReviewDialog } from '../Library/ReviewDialog';
import { ProfileIdentity } from './ProfileIdentity';
import { ShelfBookCard } from './ShelfBookCard';

const MAX_BOOKS = 96;
const STATUS_ICON: Record<string, LibraryIconName> = {
  WANT_TO_READ: 'wanted',
  READING: 'reading',
  READ: 'read',
  NOT_FINISHED: 'dropped',
};

interface ProfileHeroProps {
  user: ProfileUser;
  books: UserProfileBook[];
  booksLoading: boolean;
  status: EBookStatus | null;
  statusOptions: ProfileFilterOptions['statusOptions'];
  onStatusChange: (status: EBookStatus | null) => void;
  editProps?: ProfileEditProps;
  visitorProps?: ProfileVisitorProps;
}

/**
 * The library as a lit bookcase beside the profile. The status filter pushes
 * the other books back instead of removing them, so the shelf keeps its shape.
 */
export const ProfileHero: React.FC<ProfileHeroProps> = ({
  user,
  books,
  booksLoading,
  status,
  statusOptions,
  onStatusChange,
  editProps,
  visitorProps,
}) => {
  const { t } = useTranslation();
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [onRight, setOnRight] = useState(false);
  // Built once the library has loaded, not once per page of it.
  const shelfBooks = useMemo(
    () => (booksLoading ? [] : books.slice(0, MAX_BOOKS).map(toSceneBook)),
    [books, booksLoading]
  );
  const counts = useMemo(() => countByStatus(books), [books]);
  const highlight = useMemo(
    () =>
      status
        ? new Set(
            books.filter((b) => b.userData?.status === status).map((b) => b.id)
          )
        : null,
    [books, status]
  );

  const {
    canvasRef,
    sceneRef,
    status: sceneStatus,
  } = useLazyScene<ShelfScene>(
    async (canvas) => {
      // Still waiting for the library, which is not a failure.
      if (shelfBooks.length === 0) return new Promise(() => {});
      const { mountShelfScene } = await import('@/lib/three/shelfScene');
      return mountShelfScene(canvas, shelfBooks, {
        font: WW.serif,
        onHover: setHoverId,
        onPick: (id, right) => {
          setPickedId((prev) => (prev === id ? null : id));
          setOnRight(right);
        },
      });
    },
    [shelfBooks]
  );

  useEffect(() => {
    sceneRef.current?.setHighlight(highlight);
  }, [sceneStatus, highlight, sceneRef]);
  useEffect(() => {
    sceneRef.current?.setPicked(pickedId);
  }, [sceneStatus, pickedId, sceneRef]);

  const options = statusOptions
    .map((o) => ({
      id: o.value as string,
      label: o.label,
      count: counts[o.value] ?? 0,
      color: WW_STATUS[o.value],
      icon: STATUS_ICON[o.value],
    }))
    .filter((o) => o.count > 0);
  const byId = (id: string | null) => shelfBooks.find((b) => b.id === id);
  const picked = byId(pickedId);
  const pickedBook = books.find((b) => b.id === pickedId);
  const facts = pickedBook ? bookFacts(pickedBook) : null;
  const hovered = byId(hoverId);
  const hasShelf =
    sceneStatus !== 'failed' && (booksLoading || shelfBooks.length > 0);
  const shelfReady = sceneStatus === 'ready';

  return (
    <Box
      component="section"
      aria-labelledby="who"
      sx={{
        width: '100%',
        maxWidth: PAGE_MAX,
        mx: 'auto',
        px: PAGE_X,
        py: { xs: 4, md: 5 },
        boxSizing: 'border-box',
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0,1fr)',
          lg: hasShelf ? '440px minmax(0,1fr)' : 'minmax(0,1fr)',
        },
        gap: { xs: 4, lg: 6 },
        alignItems: 'center',
      }}
    >
      <ProfileIdentity
        user={user}
        status={status}
        isCounting={booksLoading && books.length === 0}
        statusOptions={options}
        onStatusChange={(id) => onStatusChange(id as EBookStatus | null)}
        editProps={editProps}
        visitorProps={visitorProps}
      />
      <Box sx={{ minWidth: 0, display: hasShelf ? 'block' : 'none' }}>
        <Box
          sx={{ position: 'relative', height: { xs: 420, sm: 520, lg: 560 } }}
        >
          <Box
            component="canvas"
            ref={canvasRef}
            role="img"
            aria-label={t('profile.shelf.label', { count: shelfBooks.length })}
            sx={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              display: 'block',
              opacity: shelfReady ? 1 : 0,
              transition: 'opacity .5s',
              cursor: hoverId ? 'pointer' : 'default',
            }}
          />
          {!shelfReady && (
            <Box sx={{ position: 'absolute', inset: 0 }}>
              <ShelfBone />
            </Box>
          )}
          {picked && (
            <ShelfBookCard
              book={picked}
              side={onRight ? 'left' : 'right'}
              review={facts?.review ?? null}
              onReview={() => setReading(true)}
              onClose={() => setPickedId(null)}
            />
          )}
        </Box>
        <Box
          component="p"
          aria-live="polite"
          sx={{
            m: '14px 0 0',
            minHeight: '1.5em',
            textAlign: 'center',
            fontFamily: WW.serif,
            fontSize: 16,
            color: hovered ? WW.ink : WW.mute,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {hovered
            ? `${hovered.title}, ${hovered.author}`
            : books.length > MAX_BOOKS
              ? t('profile.shelf.more', { count: books.length - MAX_BOOKS })
              : null}
        </Box>
      </Box>
      <ReviewDialog
        book={reading ? facts : null}
        onClose={() => setReading(false)}
      />
    </Box>
  );
};
