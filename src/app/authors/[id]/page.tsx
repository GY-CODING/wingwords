'use client';

import { WwAvatar } from '@/app/components/ww/WwAvatar';
import { WwButton } from '@/app/components/ww/WwButton';
import { CoverBones } from '@/app/components/ww/skeletons/CoverBones';
import { WwBone, WwBoneLines } from '@/app/components/ww/WwBone';
import { WwCover } from '@/app/components/ww/WwCover';
import { WwSection } from '@/app/components/ww/WwSection';
import { displaySx, pageSx, pressSx, WW } from '@/app/components/ww/tokens';
import { ListCoverFan } from '@/app/profile/components/ListCard/ListCoverFan';
import { useAuthor } from '@/hooks/useAuthor';
import { useTranslation } from '@/hooks/useTranslation';
import { Box } from '@mui/material';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useState } from 'react';

const STEP = 24;
const BOOKS_GRID_SX = {
  display: 'grid',
  gridTemplateColumns: {
    xs: 'repeat(2, minmax(0,1fr))',
    sm: 'repeat(auto-fill, minmax(170px, 1fr))',
  },
  gap: { xs: '24px 16px', md: '40px 28px' },
} as const;

function AuthorSkeleton() {
  return (
    <Box aria-busy="true" sx={{ width: '100%', pb: { xs: 14, md: 15 } }}>
      <Box
        sx={{
          ...pageSx,
          pt: { xs: 5, md: 10 },
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '200px minmax(0,1fr)' },
          gap: { xs: 3, md: 6 },
          alignItems: 'start',
        }}
      >
        <WwBone
          r="50%"
          sx={{ width: { xs: 120, md: 180 }, height: { xs: 120, md: 180 } }}
        />
        <Box sx={{ maxWidth: 820 }}>
          <WwBone w="75%" r={14} sx={{ height: { xs: 46, md: 78 } }} />
          <WwBone w={170} h={20} sx={{ mt: 2 }} />
          <WwBoneLines lines={5} h={18} gap={1.75} sx={{ mt: 3 }} />
        </Box>
      </Box>
      <Box sx={{ ...pageSx, pt: { xs: 8, md: 12 } }}>
        <WwBone w={200} h={48} r={12} sx={{ mb: 4 }} />
        <CoverBones count={12} gridSx={BOOKS_GRID_SX} />
      </Box>
    </Box>
  );
}

export default function AuthorPage() {
  const { id } = useParams<{ id: string }>();
  const { t } = useTranslation();
  const { author, isLoading, notFound } = useAuthor(Number(id));
  const [shown, setShown] = useState(STEP);
  const [fullBio, setFullBio] = useState(false);

  if (isLoading) return <AuthorSkeleton />;
  if (notFound || !author) {
    return (
      <Box sx={{ ...pageSx, py: { xs: 10, md: 16 } }}>
        <Box component="h1" sx={{ ...displaySx, fontSize: { xs: 36, md: 56 } }}>
          {t('author.notFound')}
        </Box>
        <WwButton href="/books" sx={{ mt: 4 }}>
          {t('nav.books')}
        </WwButton>
      </Box>
    );
  }

  const count = author.booksCount > 0 ? author.booksCount : author.books.length;
  const books = [...author.books].sort(
    (a, b) => (b.releaseYear ?? 0) - (a.releaseYear ?? 0)
  );

  return (
    <Box sx={{ width: '100%', pb: { xs: 14, md: 15 } }}>
      <Box
        component="section"
        aria-labelledby="author-name"
        sx={{
          ...pageSx,
          pt: { xs: 5, md: 10 },
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            md: '200px minmax(0,1fr)',
            lg: '200px minmax(0,1fr) 340px',
          },
          gap: { xs: 3, md: 6 },
          alignItems: 'start',
        }}
      >
        <WwAvatar
          name={author.name}
          src={author.image?.url}
          size={180}
          ring
          sx={{ width: { xs: 120, md: 180 }, height: { xs: 120, md: 180 } }}
        />
        <Box className="ww-in" sx={{ minWidth: 0, maxWidth: 820 }}>
          <Box
            component="h1"
            id="author-name"
            sx={{
              ...displaySx,
              fontSize: { xs: 44, md: 'clamp(56px, 6vw, 84px)' },
              textWrap: 'balance',
            }}
          >
            {author.name}
          </Box>
          <Box
            component="p"
            sx={{
              m: '14px 0 0',
              fontFamily: WW.serif,
              fontSize: 19,
              color: WW.lilac,
            }}
          >
            {t('author.books', { count })}
            {author.bornYear
              ? `, ${t('author.bornYear', { year: author.bornYear })}`
              : ''}
          </Box>
          {author.bio && (
            <>
              <Box
                component="p"
                sx={{
                  m: '24px 0 0',
                  fontFamily: WW.serif,
                  fontSize: 19,
                  lineHeight: 1.65,
                  color: WW.soft,
                  ...(fullBio
                    ? {}
                    : {
                        display: '-webkit-box',
                        WebkitLineClamp: 5,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }),
                }}
              >
                {author.bio}
              </Box>
              {author.bio.length > 420 && (
                <Box
                  component="button"
                  type="button"
                  onClick={() => setFullBio((v) => !v)}
                  aria-expanded={fullBio}
                  sx={{
                    mt: 1.5,
                    p: 0,
                    border: 0,
                    background: 'none',
                    color: WW.lilac,
                    font: `16px ${WW.serif}`,
                    cursor: 'pointer',
                    ...pressSx,
                  }}
                >
                  {fullBio ? t('author.bio.less') : t('author.bio.more')}
                </Box>
              )}
            </>
          )}
        </Box>
        <Box
          className="list-card"
          sx={{ display: { xs: 'none', lg: 'block' }, height: 340 }}
        >
          <ListCoverFan
            coverUrls={[
              ...new Set(
                books.map((b) => b.cover?.url).filter((u): u is string => !!u)
              ),
            ].slice(0, 5)}
          />
        </Box>
      </Box>

      <WwSection
        id="author-books"
        title={t('author.booksSection')}
        sx={{ ...pageSx, mt: { xs: 8, md: 14 } }}
      >
        {books.length === 0 ? (
          <Box
            component="p"
            sx={{ m: 0, fontFamily: WW.serif, fontSize: 18, color: WW.soft }}
          >
            {t('author.noBooksFound')}
          </Box>
        ) : (
          <>
            <Box sx={BOOKS_GRID_SX}>
              {books.slice(0, shown).map((b) => (
                <Box
                  key={b.id}
                  component={Link}
                  href={`/books/${b.id}`}
                  sx={{ textDecoration: 'none', minWidth: 0, ...pressSx }}
                >
                  <WwCover
                    src={b.cover?.url}
                    title={b.title}
                    width="100%"
                    radius={8}
                    sx={{ boxShadow: '0 18px 40px rgba(0,0,0,.5)' }}
                  />
                  <Box
                    component="h3"
                    sx={{
                      m: '14px 0 0',
                      fontFamily: WW.serif,
                      fontWeight: 600,
                      fontSize: 17,
                      lineHeight: 1.25,
                      color: WW.ink,
                    }}
                  >
                    {b.title}
                  </Box>
                  <Box
                    component="p"
                    sx={{
                      m: '4px 0 0',
                      fontFamily: WW.serif,
                      fontSize: 14,
                      color: WW.mute,
                    }}
                  >
                    {[b.series, b.releaseYear].filter(Boolean).join(', ')}
                  </Box>
                </Box>
              ))}
            </Box>
            {shown < books.length && (
              <WwButton
                variant="outline"
                onClick={() => setShown((n) => n + STEP)}
                sx={{ mt: 5 }}
              >
                {t('author.more', { count: books.length - shown })}
              </WwButton>
            )}
          </>
        )}
      </WwSection>
    </Box>
  );
}
