/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import AnimatedAlert from '@/app/components/atoms/Alert/Alert';
import { BookReadingPanel } from '@/app/books/components/BookReadingPanel';
import { useHallOfFame } from '@/hooks/useHallOfFame';
import { HallOfFameToggle } from '@/app/books/components/HallOfFameToggle';
import { HALL_OF_FAME_MAX_BOOKS } from '@/utils/constants/hallOfFame';
import { useUser } from '@/hooks/useUser';
import { ESeverity } from '@/utils/constants/ESeverity';
import { Box } from '@mui/material';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import React from 'react';
import BookDetailsSkeleton from '@/app/components/molecules/BookDetailsSkeleton';
import { useTranslation } from '@/lib/i18n/I18nProvider';
import { EditionSelector } from '@/app/components/molecules/EditionSelector/EditionSelector';
import { Edition } from '@/domain/HardcoverBook';
import useMergedBook from '@/hooks/books/useMergedBook';
import { useEditionSelection } from '@/hooks/useEditionSelection';
import { DEFAULT_COVER_IMAGE } from '@/utils/constants/constants';
import { BookHero } from '@/app/books/components/BookHero/BookHero';
import { WwAvatar } from '@/app/components/ww/WwAvatar';
import { WwButton } from '@/app/components/ww/WwButton';
import { WwSection } from '@/app/components/ww/WwSection';
import { cardSx, hoverCardSx, pageSx, WW } from '@/app/components/ww/tokens';

export default function BookDetails() {
  const params = useParams();
  const { data: user } = useUser();
  const {
    data: book,
    isLoading: isMergedLoading,
    mutate,
  } = useMergedBook(params.id as string);

  const authorName = React.useMemo(() => {
    if (!book) return '';
    if (typeof book.author === 'string') return book.author;
    return book.author?.name || '';
  }, [book]);

  const authorId = React.useMemo(() => {
    if (!book) return null;
    if (typeof book.author === 'object' && book.author?.id)
      return book.author.id;
    return null;
  }, [book]);

  const authorImage = React.useMemo(() => {
    if (!book || typeof book.author !== 'object') return null;
    return (book.author as any)?.image?.url || null;
  }, [book]);

  const authorBio = React.useMemo(() => {
    if (!book || typeof book.author !== 'object') return null;
    return (book.author as any)?.biography || null;
  }, [book]);

  const coverUrl = React.useMemo(() => {
    if (!book) return DEFAULT_COVER_IMAGE;
    if (book.cover?.url) return book.cover.url;
    if ((book as any).image) return (book as any).image;
    return DEFAULT_COVER_IMAGE;
  }, [book]);

  const [editionNotification, setEditionNotification] = React.useState<{
    open: boolean;
    success: boolean;
    message: string;
  }>({ open: false, success: false, message: '' });

  const {
    selectedEdition,
    setSelectedEdition,
    displayTitle,
    displayImage,
    isSaving,
  } = useEditionSelection({
    editions: book?.editions || [],
    Book: book || undefined,
    defaultCoverUrl: coverUrl,
    defaultTitle: book?.title || '',
    onEditionSaved: (success, message) => {
      setEditionNotification({ open: true, success, message });
    },
  });

  const {
    data: hallOfFame,
    handleAddBookToHallOfFame,
    isLoadingAddToHallOfFame,
    isLoadingDeleteToHallOfFame,
    setIsUpdatedAddToHallOfFame,
    setIsErrorAddToHallOfFame,
    isErrorAddToHallOfFame,
    isUpdatedAddToHallOfFame,
    handleDeleteBookToHallOfFame,
    setIsErrorDeleteToHallOfFame,
    isUpdatedDeleteToHallOfFame,
    setIsUpdatedDeleteToHallOfFame,
    isErrorDeleteToHallOfFame,
  } = useHallOfFame(user?.id || '');

  const isOnHallOfFame =
    !!book && !!hallOfFame?.books.includes(String(book.id));
  const isHallOfFameFull =
    (hallOfFame?.books.length ?? 0) >= HALL_OF_FAME_MAX_BOOKS;
  const isLoggedIn = !!user;
  const { t } = useTranslation();
  const [fullSynopsis, setFullSynopsis] = React.useState(false);

  const allEditions: Edition[] = React.useMemo(() => {
    if (!book?.editions) return [];
    return book.editions;
  }, [book]);

  if (isMergedLoading) {
    return <BookDetailsSkeleton />;
  }
  if (!book) return null;

  const pageCount = selectedEdition?.pages || book.pageCount || 0;

  return (
    <Box sx={{ width: '100%' }}>
      <BookHero
        book={book}
        title={displayTitle || book.title}
        coverUrl={displayImage || coverUrl}
        pageCount={pageCount}
        authorName={authorName}
        authorId={authorId}
        editions={
          allEditions.length > 0 && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                flexWrap: 'wrap',
              }}
            >
              <Box
                component="span"
                sx={{ fontFamily: WW.serif, fontSize: 15, color: WW.mute }}
              >
                {allEditions.length}{' '}
                {allEditions.length === 1
                  ? t('book.detail.edition.singular')
                  : t('book.detail.edition.plural')}
              </Box>
              <EditionSelector
                editions={allEditions}
                selectedEdition={selectedEdition}
                onEditionChange={setSelectedEdition}
                disabled={isSaving || !isLoggedIn}
              />
            </Box>
          )
        }
      />

      <Box
        sx={{
          ...pageSx,
          pt: { xs: 5, md: 10 },
          pb: { xs: 14, md: 15 },
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0,1fr)',
            md: 'minmax(0,1fr) 400px',
          },
          gap: { xs: 6, md: 8 },
          alignItems: 'start',
        }}
      >
        <Box
          sx={{
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: { xs: 8, md: 12 },
          }}
        >
          {book.description && (
            <WwSection id="synopsis" title={t('book.hero.synopsis')} size="md">
              <Box
                sx={{
                  fontFamily: WW.serif,
                  fontSize: 18,
                  lineHeight: 1.7,
                  color: WW.soft,
                  maxWidth: 720,
                  '& p': { m: '0 0 1em' },
                  '& a': { color: WW.lilac },
                  ...(fullSynopsis
                    ? {}
                    : {
                        display: '-webkit-box',
                        WebkitLineClamp: { xs: 7, md: 10 },
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }),
                }}
                dangerouslySetInnerHTML={{ __html: book.description }}
              />
              {book.description.length > 600 && (
                <WwButton
                  variant="ghost"
                  size="sm"
                  onClick={() => setFullSynopsis((v) => !v)}
                  ariaPressed={fullSynopsis}
                  sx={{ mt: 1.5, ml: -1.5 }}
                >
                  {fullSynopsis
                    ? t('author.bio.less')
                    : t('book.hero.readMore')}
                </WwButton>
              )}
            </WwSection>
          )}
          {authorName && (
            <WwSection
              id="author"
              title={t('book.detail.about.author')}
              size="md"
            >
              <Box
                component={authorId ? Link : 'div'}
                href={authorId ? `/authors/${authorId}` : undefined}
                sx={{
                  ...hoverCardSx,
                  display: 'flex',
                  gap: 3,
                  alignItems: 'flex-start',
                  p: { xs: 2.5, md: 3.5 },
                  textDecoration: 'none',
                }}
              >
                <WwAvatar name={authorName} src={authorImage} size={88} />
                <Box sx={{ minWidth: 0 }}>
                  <Box
                    component="h3"
                    sx={{
                      m: 0,
                      fontFamily: WW.serif,
                      fontWeight: 600,
                      fontSize: 26,
                      color: WW.ink,
                    }}
                  >
                    {authorName}
                  </Box>
                  {authorBio && (
                    <Box
                      component="p"
                      sx={{
                        m: '8px 0 0',
                        fontFamily: WW.serif,
                        fontSize: 17,
                        lineHeight: 1.6,
                        color: WW.soft,
                        display: '-webkit-box',
                        WebkitLineClamp: 4,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {authorBio}
                    </Box>
                  )}
                  {authorId && (
                    <Box
                      component="span"
                      sx={{
                        display: 'inline-block',
                        mt: 1.5,
                        fontFamily: WW.serif,
                        fontSize: 16,
                        color: WW.lilac,
                      }}
                    >
                      {t('book.detail.view.profile')}
                    </Box>
                  )}
                </Box>
              </Box>
            </WwSection>
          )}
        </Box>

        <Box
          sx={{
            ...cardSx,
            p: { xs: 2.5, md: 3.5 },
            position: { md: 'sticky' },
            top: { md: 96 },
            order: { xs: -1, md: 0 },
          }}
        >
          <BookReadingPanel
            apiBook={book as any}
            bookId={book.id}
            isRatingLoading={isMergedLoading}
            mutate={mutate as any}
            isLoggedIn={isLoggedIn}
            selectedEdition={selectedEdition}
            pageCount={pageCount || undefined}
            hallOfFame={
              user && (
                <HallOfFameToggle
                  isInHallOfFame={isOnHallOfFame}
                  isFull={isHallOfFameFull}
                  isLoading={
                    isLoadingAddToHallOfFame || isLoadingDeleteToHallOfFame
                  }
                  onAdd={() => handleAddBookToHallOfFame(String(book.id))}
                  onRemove={() => handleDeleteBookToHallOfFame(String(book.id))}
                />
              )
            }
          />
          {!isLoggedIn && (
            <WwButton href="/auth/login" sx={{ mt: 2, width: '100%' }}>
              {t('nav.login')}
            </WwButton>
          )}
        </Box>
      </Box>

      {/* Alerts */}
      <AnimatedAlert
        open={isUpdatedAddToHallOfFame}
        onClose={() => setIsUpdatedAddToHallOfFame(false)}
        message={t('book.detail.hallOfFame.add.success')}
        severity={ESeverity.SUCCESS}
      />
      <AnimatedAlert
        open={isErrorAddToHallOfFame}
        onClose={() => setIsErrorAddToHallOfFame(false)}
        message={t('book.detail.hallOfFame.add.error')}
        severity={ESeverity.ERROR}
      />
      <AnimatedAlert
        open={isUpdatedDeleteToHallOfFame}
        onClose={() => setIsUpdatedDeleteToHallOfFame(false)}
        message={t('book.detail.hallOfFame.delete.success')}
        severity={ESeverity.SUCCESS}
      />
      <AnimatedAlert
        open={isErrorDeleteToHallOfFame}
        onClose={() => setIsErrorDeleteToHallOfFame(false)}
        message={t('book.detail.hallOfFame.delete.error')}
        severity={ESeverity.ERROR}
      />
      <AnimatedAlert
        open={editionNotification.open}
        onClose={() =>
          setEditionNotification((prev) => ({ ...prev, open: false }))
        }
        message={editionNotification.message}
        severity={
          editionNotification.success ? ESeverity.SUCCESS : ESeverity.ERROR
        }
      />
    </Box>
  );
}
