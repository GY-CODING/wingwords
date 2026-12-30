'use client';

import { useTranslation } from '@/lib/i18n/I18nProvider';
import { Box } from '@mui/material';
import { PageHeroBone } from '@/app/components/ww/skeletons/PageHeroBone';
import { WwBone } from '@/app/components/ww/WwBone';
import { WwPills } from '@/app/components/ww/WwPills';
import { displaySx, pageSx, WW } from '@/app/components/ww/tokens';
import { Suspense } from 'react';
import { EmptyShelf } from '@/app/components/ww/EmptyShelf';
import { CoverWall } from './components/CoverWall/CoverWall';
import { BooksFilters } from './components/BooksFilters/BooksFilters';
import { BooksGrid } from './components/BooksGrid/BooksGrid';
import { BooksSearchBar } from './components/BooksSearchBar/BooksSearchBar';
import { AuthorCard } from './components/AuthorCard/AuthorCard';
import { useBooksFilters } from './hooks/useBooksFilters';
import { SearchMode, useBooksSearch } from './hooks/useBooksSearch';

function BooksHero({
  query,
  onQueryChange,
  searchMode,
  onSearchModeChange,
}: {
  query: string;
  onQueryChange: (v: string) => void;
  searchMode: SearchMode;
  onSearchModeChange: (mode: SearchMode) => void;
}) {
  const { t } = useTranslation();
  return (
    <Box
      component="section"
      aria-labelledby="books-title"
      sx={{ ...pageSx, pt: { xs: 5, md: 9 }, pb: { xs: 3, md: 5 } }}
    >
      <Box
        className="ww-in"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
        }}
      >
        <Box
          component="h1"
          id="books-title"
          sx={{
            ...displaySx,
            fontSize: { xs: 44, md: 'clamp(56px, 7vw, 96px)' },
            textWrap: 'balance',
          }}
        >
          {t('library.hero.title')}
        </Box>
        <Box
          component="p"
          sx={{
            m: '18px 0 32px',
            fontFamily: WW.serif,
            fontSize: { xs: 18, md: 21 },
            color: WW.soft,
            maxWidth: 620,
          }}
        >
          {t('library.hero.subtitle')}
        </Box>
        <BooksSearchBar
          value={query}
          onChange={onQueryChange}
          placeholder={
            searchMode === 'books'
              ? t('library.search.placeholder.books')
              : t('library.search.placeholder.authors')
          }
        />
        <Box sx={{ mt: 2 }}>
          <WwPills
            label={t('library.search.mode.label')}
            value={searchMode}
            onChange={onSearchModeChange}
            options={[
              { id: 'books', label: t('library.search.mode.books') },
              { id: 'authors', label: t('library.search.mode.authors') },
            ]}
          />
        </Box>
      </Box>
    </Box>
  );
}

function BooksContent() {
  const { t } = useTranslation();
  const {
    query,
    setQuery,
    books,
    authors,
    searchMode,
    setSearchMode,
    isLoading,
    hasSearched,
    failed,
    retry,
  } = useBooksSearch();
  const {
    filters,
    filteredBooks,
    filterOptions,
    activeFiltersCount,
    setAuthor,
    setSeries,
    setSortBy,
    resetFilters,
  } = useBooksFilters(books);

  const showBooksGrid =
    searchMode === 'books' && (isLoading || filteredBooks.length > 0);
  const showBooksEmpty =
    searchMode === 'books' &&
    !isLoading &&
    !failed &&
    hasSearched &&
    filteredBooks.length === 0;
  const showAuthorsEmpty =
    searchMode === 'authors' &&
    !isLoading &&
    !failed &&
    hasSearched &&
    authors.length === 0;

  return (
    <Box sx={{ width: '100%', pb: { xs: '100px', md: '120px' } }}>
      <BooksHero
        query={query}
        onQueryChange={setQuery}
        searchMode={searchMode}
        onSearchModeChange={setSearchMode}
      />

      {/* Results section */}
      <Box
        sx={{
          ...pageSx,
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
        }}
      >
        {failed && (
          <EmptyShelf
            title={t('library.error.title')}
            text={t('library.error.subtitle')}
            action={t('library.error.retry')}
            onAction={retry}
          />
        )}

        {searchMode === 'books' && !failed && (hasSearched || isLoading) && (
          <BooksFilters
            filters={filters}
            filterOptions={filterOptions}
            activeFiltersCount={activeFiltersCount}
            resultsCount={filteredBooks.length}
            onAuthorChange={setAuthor}
            onSeriesChange={setSeries}
            onSortByChange={setSortBy}
            onReset={resetFilters}
          />
        )}

        {showBooksGrid && (
          <BooksGrid books={filteredBooks} isLoading={isLoading} />
        )}

        {searchMode === 'authors' && (isLoading || authors.length > 0) && (
          <Box
            aria-busy={isLoading}
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'repeat(2, minmax(0, 1fr))',
                md: 'repeat(4, minmax(0, 1fr))',
              },
              gap: { xs: 1, md: 3 },
            }}
          >
            {isLoading
              ? Array.from({ length: 8 }, (_, i) => (
                  <Box
                    key={i}
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 2,
                      p: 3,
                    }}
                  >
                    <WwBone w={128} h={128} r="50%" />
                    <WwBone w="70%" h={20} />
                    <WwBone w="40%" h={15} />
                  </Box>
                ))
              : authors.map((author) => (
                  <AuthorCard key={author.id} author={author} />
                ))}
          </Box>
        )}

        {(showBooksEmpty || showAuthorsEmpty) &&
          (activeFiltersCount > 0 && showBooksEmpty ? (
            <EmptyShelf
              title={t('library.empty.noFiltersMatch.title')}
              text={t('library.empty.noFiltersMatch.subtitle')}
              action={t('library.empty.noFiltersMatch.action')}
              onAction={resetFilters}
            />
          ) : (
            <EmptyShelf
              title={t('library.empty.noResults.title')}
              text={t('library.empty.noResults.subtitle')}
            />
          ))}
      </Box>
      {!hasSearched && !isLoading && (
        <CoverWall label={t('library.empty.initial')} />
      )}
    </Box>
  );
}

export default function BooksPage() {
  return (
    <Suspense fallback={<PageHeroBone />}>
      <BooksContent />
    </Suspense>
  );
}
