'use client';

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
import { calculateStats } from '@/utils/stats/calculateStats';
import { countByStatus } from '../../utils/readingStats';
import type {
  ProfileFilterOptions,
  ProfileUser,
} from '../../utils/profileTypes';
import { bookFacts } from '../Library/bookFacts';
import { ReviewDialog } from '../Library/ReviewDialog';
import { ProfileIdentity } from './ProfileIdentity';
import { ShelfBookCard } from './ShelfBookCard';

const MAX_BOOKS = 96;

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
 * The library as a lit bookcase behind the profile. The status filter pushes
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
      if (shelfBooks.length === 0) return null;
      const { mountShelfScene } = await import('@/lib/three/shelfScene');
      return mountShelfScene(canvas, shelfBooks, {
        font: WW.serif,
        onHover: setHoverId,
        onPick: (id) => setPickedId((prev) => (prev === id ? null : id)),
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

  const read = books.filter((b) => b.userData?.status === EBookStatus.READ);
  const stats = [
    {
      label: t('profile.hero.read'),
      value: read.length,
      color: WW_STATUS.READ,
    },
    {
      label: t('profile.hero.pages'),
      value: calculateStats(books).totalPages,
    },
    {
      label: t('profile.hero.reading'),
      value: counts[EBookStatus.READING] ?? 0,
      color: WW_STATUS.READING,
    },
    editProps
      ? { label: t('profile.hero.friends'), value: editProps.friendsCount }
      : { label: t('profile.hero.library'), value: books.length },
  ];
  const options = [
    { id: 'all', label: t('profile.hero.all'), count: books.length },
    ...statusOptions
      .map((o) => ({
        id: o.value as string,
        label: o.label,
        count: counts[o.value] ?? 0,
        color: WW_STATUS[o.value],
      }))
      .filter((o) => o.count > 0),
  ];
  const byId = (id: string | null) => shelfBooks.find((b) => b.id === id);
  const picked = byId(pickedId);
  const pickedBook = books.find((b) => b.id === pickedId);
  const facts = pickedBook ? bookFacts(pickedBook) : null;
  const hovered = byId(hoverId);
  const hasShelf = sceneStatus !== 'failed' && shelfBooks.length > 0;

  return (
    <Box
      component="section"
      aria-labelledby="who"
      sx={{ position: 'relative', minHeight: { md: 720 }, overflow: 'hidden' }}
    >
      <Box
        sx={{
          position: 'relative',
          maxWidth: PAGE_MAX,
          mx: 'auto',
          px: PAGE_X,
          py: { xs: 4, md: 5 },
          boxSizing: 'border-box',
          zIndex: 1,
          pointerEvents: 'none',
        }}
      >
        <ProfileIdentity
          user={user}
          stats={stats}
          status={status ?? 'all'}
          statusOptions={options}
          onStatusChange={(id) =>
            onStatusChange(id === 'all' ? null : (id as EBookStatus))
          }
          editProps={editProps}
          visitorProps={visitorProps}
        />
      </Box>
      <Box
        sx={{
          position: { xs: 'relative', md: 'absolute' },
          inset: { md: 0 },
          height: { xs: hasShelf ? 460 : 0, md: 'auto' },
          display: hasShelf ? 'block' : 'none',
        }}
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
            cursor: hoverId ? 'pointer' : 'default',
          }}
        />
        {picked && (
          <ShelfBookCard
            book={picked}
            review={facts?.review ?? null}
            onReview={() => setReading(true)}
            onClose={() => setPickedId(null)}
          />
        )}
        {!picked && (
          <Box
            component="p"
            aria-live="polite"
            sx={{
              position: 'absolute',
              left: { xs: 16, md: '40%' },
              right: { xs: 16, md: 24 },
              bottom: { xs: 14, md: 40 },
              textAlign: 'center',
              m: 0,
              fontFamily: WW.serif,
              fontSize: 16,
              color: hovered ? WW.ink : WW.faint,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              pointerEvents: 'none',
            }}
          >
            {hovered
              ? `${hovered.title}, ${hovered.author}`
              : books.length > MAX_BOOKS
                ? t('profile.shelf.more', { count: books.length - MAX_BOOKS })
                : t('profile.shelf.hint')}
          </Box>
        )}
      </Box>
      <ReviewDialog
        book={reading ? facts : null}
        onClose={() => setReading(false)}
      />
    </Box>
  );
};
