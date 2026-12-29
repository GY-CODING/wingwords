'use client';

import { WwCover } from '@/app/components/ww/WwCover';
import { WwStars } from '@/app/components/ww/WwStars';
import { displaySx, PAGE_MAX, PAGE_X, WW } from '@/app/components/ww/tokens';
import HardcoverBook from '@/domain/HardcoverBook';
import { useLazyScene } from '@/hooks/three/useLazyScene';
import { useTranslation } from '@/lib/i18n/I18nProvider';
import type { ReadingScene } from '@/lib/three/readingScene';
import { getReadingProgress } from '@/utils/functions/getReadingProgress';
import { coverTextureUrl } from '@/utils/three/coverUrl';
import { parseHex } from '@/utils/three/color';
import { Box } from '@mui/material';
import Link from 'next/link';
import React, { useEffect, useState } from 'react';

interface BookHeroProps {
  book: HardcoverBook;
  title: string;
  coverUrl: string;
  pageCount: number;
  authorName: string;
  authorId: string | number | null;
  editions: React.ReactNode;
}

/** The book itself in 3D: it opens under the pointer and its ribbon marks your progress. */
export const BookHero: React.FC<BookHeroProps> = ({
  book,
  title,
  coverUrl,
  pageCount,
  authorName,
  authorId,
  editions,
}) => {
  const { t, locale } = useTranslation();
  const [hovering, setHovering] = useState(false);
  const progress =
    getReadingProgress(book.userData?.progress ?? 0, pageCount)
      .progressPercentage / 100;
  const sceneBook = {
    id: `${book.id}-${coverUrl}`,
    title,
    author: authorName,
    color: parseHex(book.cover?.color),
    coverUrl: coverTextureUrl(coverUrl),
    progress,
  };

  const { canvasRef, sceneRef, status } = useLazyScene<ReadingScene>(
    async (canvas) => {
      const { mountReadingScene } = await import('@/lib/three/readingScene');
      return mountReadingScene(canvas, {
        font: WW.serif,
        onHover: setHovering,
      });
    },
    []
  );

  useEffect(() => {
    if (status === 'ready') sceneRef.current?.setBook(sceneBook);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, sceneBook.id, progress, sceneRef]);

  const series = book.series?.[0]?.name;
  const avg = book.averageRating ?? 0;

  return (
    <Box
      component="section"
      aria-labelledby="book-title"
      sx={{ position: 'relative', height: { md: 620 }, overflow: 'hidden' }}
    >
      <Box
        sx={{
          position: { xs: 'relative', md: 'absolute' },
          inset: { md: 0 },
          height: { xs: 360, md: 'auto' },
        }}
      >
        <Box
          component="canvas"
          ref={canvasRef}
          aria-hidden
          sx={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            display: status === 'failed' ? 'none' : 'block',
            cursor: hovering ? 'pointer' : 'default',
          }}
        />
        {status === 'failed' && (
          <Box
            sx={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: { xs: 'center', md: 'flex-start' },
              pl: { md: '12%' },
            }}
          >
            <WwCover
              src={coverUrl}
              title={title}
              color={book.cover?.color}
              width={220}
              radius={8}
              sx={{
                transform: 'perspective(900px) rotateY(16deg)',
                boxShadow: '0 30px 60px rgba(0,0,0,.6)',
              }}
            />
          </Box>
        )}
      </Box>
      <Box
        sx={{
          position: 'relative',
          maxWidth: PAGE_MAX,
          height: '100%',
          mx: 'auto',
          px: PAGE_X,
          boxSizing: 'border-box',
          display: 'flex',
          justifyContent: { md: 'flex-end' },
          alignItems: 'center',
          pointerEvents: 'none',
          pb: { xs: 3, md: 0 },
        }}
      >
        <Box
          className="ww-in"
          sx={{ width: 'min(560px, 100%)', pointerEvents: 'auto' }}
        >
          {series && (
            <Box
              component="p"
              sx={{
                m: '0 0 14px',
                fontFamily: WW.serif,
                fontSize: 18,
                color: WW.lilac,
              }}
            >
              {series}
            </Box>
          )}
          <Box
            component="h1"
            id="book-title"
            sx={{
              ...displaySx,
              fontSize: { xs: 40, md: 'clamp(44px, 4.6vw, 64px)' },
              textWrap: 'balance',
            }}
          >
            {title}
          </Box>
          {authorName && (
            <Box
              component={authorId ? Link : 'p'}
              href={authorId ? `/authors/${authorId}` : undefined}
              sx={{
                display: 'inline-block',
                m: '12px 0 0',
                fontFamily: WW.serif,
                fontSize: 22,
                fontStyle: 'italic',
                color: WW.soft,
                textDecoration: 'none',
                '&:hover': { color: WW.lilac },
              }}
            >
              {authorName}
            </Box>
          )}
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: '12px 28px',
              mt: 4,
            }}
          >
            {avg > 0 && (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                <Box
                  component="span"
                  sx={{
                    fontFamily: WW.serif,
                    fontSize: 40,
                    fontWeight: 600,
                    lineHeight: 1,
                    color: WW.yellow,
                  }}
                >
                  {avg.toLocaleString(locale, { maximumFractionDigits: 1 })}
                </Box>
                <Box>
                  <WwStars
                    value={avg}
                    tone="average"
                    label={t('ww.rating.average', { rating: avg.toFixed(1) })}
                  />
                  <Box
                    component="span"
                    sx={{
                      display: 'block',
                      fontFamily: WW.serif,
                      fontSize: 14,
                      color: WW.mute,
                    }}
                  >
                    {t('book.hero.average')}
                  </Box>
                </Box>
              </Box>
            )}
            {pageCount > 0 && (
              <Box>
                <Box
                  component="span"
                  sx={{
                    fontFamily: WW.serif,
                    fontSize: 40,
                    fontWeight: 600,
                    lineHeight: 1,
                    color: WW.ink,
                  }}
                >
                  {pageCount}
                </Box>
                <Box
                  component="span"
                  sx={{
                    display: 'block',
                    fontFamily: WW.serif,
                    fontSize: 14,
                    color: WW.mute,
                  }}
                >
                  {t('book.detail.pages')}
                </Box>
              </Box>
            )}
          </Box>
          {editions && <Box sx={{ mt: 3 }}>{editions}</Box>}
        </Box>
      </Box>
    </Box>
  );
};
