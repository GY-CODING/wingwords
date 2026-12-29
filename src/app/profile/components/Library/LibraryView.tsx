'use client';

import { WW } from '@/app/components/ww/tokens';
import type { UserProfileBook } from '@/domain/user.model';
import { useTranslation } from '@/hooks/useTranslation';
import { Box, Skeleton } from '@mui/material';
import React, { useMemo, useState } from 'react';
import type { ViewType } from '../../utils/profileTypes';
import { BookFacts, bookFacts } from './bookFacts';
import { BookRow } from './BookRow';
import { BookTile } from './BookTile';
import { CalendarView } from './CalendarView';
import { EmptyShelf } from '@/app/components/ww/EmptyShelf';
import { ReviewDialog } from './ReviewDialog';
import { TimelineView } from './TimelineView';

interface LibraryViewProps {
  books: UserProfileBook[];
  filteredBooks: UserProfileBook[];
  loading: boolean;
  hasMore: boolean;
  view: ViewType;
  isOwnProfile: boolean;
  onClearFilters: () => void;
}

const gridSx = {
  listStyle: 'none',
  m: 0,
  p: 0,
  display: 'grid',
  gridTemplateColumns: {
    xs: 'repeat(2, minmax(0,1fr))',
    sm: 'repeat(auto-fill, minmax(168px, 1fr))',
    lg: 'repeat(6, minmax(0,1fr))',
  },
  gap: { xs: '32px 18px', md: '44px 28px' },
} as const;

export const LibraryView: React.FC<LibraryViewProps> = ({
  books,
  filteredBooks,
  loading,
  hasMore,
  view,
  isOwnProfile,
  onClearFilters,
}) => {
  const { t } = useTranslation();
  const [review, setReview] = useState<BookFacts | null>(null);
  const isCards = view === 'grid' || view === 'list';
  const facts = useMemo(
    () => (isCards ? filteredBooks.map(bookFacts) : []),
    [filteredBooks, isCards]
  );

  if (loading && books.length === 0)
    return (
      <Box aria-busy="true" sx={gridSx}>
        {Array.from({ length: 12 }, (_, i) => (
          <Skeleton
            key={i}
            variant="rounded"
            sx={{
              height: 'auto',
              aspectRatio: '2 / 3',
              bgcolor: WW.surface,
              borderRadius: '6px',
            }}
          />
        ))}
      </Box>
    );
  if (books.length === 0)
    return (
      <EmptyShelf
        title={t('profile.library.empty')}
        text={isOwnProfile ? t('profile.library.emptyHint') : undefined}
        action={isOwnProfile ? t('hallOfFame.find') : undefined}
        href="/books"
      />
    );
  if (filteredBooks.length === 0)
    return (
      <EmptyShelf
        title={t('library.empty.noFiltersMatch.title')}
        text={t('library.empty.noFiltersMatch.subtitle')}
        action={t('library.empty.noFiltersMatch.action')}
        onAction={onClearFilters}
      />
    );
  if (view === 'timeline') return <TimelineView books={filteredBooks} />;
  if (view === 'calendar') return <CalendarView books={filteredBooks} />;

  return (
    <>
      {view === 'grid' ? (
        <Box component="ul" sx={gridSx}>
          {facts.map((book) => (
            <BookTile key={book.id} book={book} onReview={setReview} />
          ))}
        </Box>
      ) : (
        <Box
          component="ul"
          sx={{ listStyle: 'none', m: 0, p: 0, mx: { md: -1.75 } }}
        >
          {facts.map((book) => (
            <BookRow key={book.id} book={book} onReview={setReview} />
          ))}
        </Box>
      )}
      {hasMore && (
        <Box
          component="p"
          role="status"
          sx={{
            m: '40px 0 0',
            textAlign: 'center',
            fontFamily: WW.serif,
            fontSize: 16,
            color: WW.mute,
          }}
        >
          {t('profile.library.loadingMore')}
        </Box>
      )}
      <ReviewDialog book={review} onClose={() => setReview(null)} />
    </>
  );
};
