'use client';

import HardcoverBook from '@/domain/HardcoverBook';
import { useLazyScene } from '@/hooks/three/useLazyScene';
import { useTranslation } from '@/lib/i18n/I18nProvider';
import type { ReadingScene } from '@/lib/three/readingScene';
import { WwCover } from '@/app/components/ww/WwCover';
import { displaySx, PAGE_MAX, PAGE_X, WW } from '@/app/components/ww/tokens';
import { WwButton } from '@/app/components/ww/WwButton';
import { toSceneBook } from '@/utils/three/sceneBooks';
import { Box, Skeleton } from '@mui/material';
import React, { useEffect, useMemo, useState } from 'react';
import { HomeHeroInfo } from './HomeHeroInfo';

interface HomeHeroProps {
  books: HardcoverBook[];
  isLoading: boolean;
  name: string;
}

/**
 * The book you are reading, as a real book that opens like wings under the
 * pointer; its ribbon marks how far you are. Without WebGL the cover is flat.
 */
export const HomeHero: React.FC<HomeHeroProps> = ({
  books,
  isLoading,
  name,
}) => {
  const { t } = useTranslation();
  const sceneBooks = useMemo(() => books.map(toSceneBook), [books]);
  const [index, setIndex] = useState(0);
  const [hovering, setHovering] = useState(false);
  // Finishing a book takes it off the list while its index is still chosen.
  const at = Math.min(index, sceneBooks.length - 1);
  const current = sceneBooks[at];

  const { canvasRef, sceneRef, status } = useLazyScene<ReadingScene>(
    async (canvas) => {
      const { mountReadingScene } = await import('@/lib/three/readingScene');
      return mountReadingScene(canvas, {
        font: WW.serif,
        onHover: setHovering,
      });
    },
    [sceneBooks.length > 0]
  );

  useEffect(() => {
    if (status === 'ready' && current) sceneRef.current?.setBook(current);
  }, [status, current, sceneRef]);

  if (isLoading && !current) {
    return (
      <Skeleton
        variant="rectangular"
        sx={{ height: { xs: 560, md: 640 }, bgcolor: WW.surface }}
      />
    );
  }
  if (!current) {
    return (
      <Box
        component="section"
        aria-labelledby="now-title"
        sx={{
          maxWidth: PAGE_MAX,
          mx: 'auto',
          px: PAGE_X,
          py: { xs: 8, md: 14 },
          boxSizing: 'border-box',
        }}
      >
        <Box
          component="h1"
          id="now-title"
          sx={{ ...displaySx, fontSize: { xs: 40, md: 64 }, maxWidth: 760 }}
        >
          {t('dashboard.hero.emptyTitle')}
        </Box>
        <Box
          component="p"
          sx={{
            m: '16px 0 28px',
            fontFamily: WW.serif,
            fontSize: 19,
            color: WW.soft,
            maxWidth: 560,
          }}
        >
          {t('dashboard.hero.emptyLead', { name })}
        </Box>
        <WwButton href="/books">{t('dashboard.hero.emptyAction')}</WwButton>
      </Box>
    );
  }

  return (
    <Box
      component="section"
      aria-labelledby="now-title"
      sx={{ position: 'relative', height: { md: 700 }, overflow: 'hidden' }}
    >
      <Box
        sx={{
          position: { xs: 'relative', md: 'absolute' },
          inset: { md: 0 },
          height: { xs: 380, md: 'auto' },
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
              src={current.imageUrl}
              title={current.title}
              color={current.color}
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
          pb: { xs: 2, md: 0 },
        }}
      >
        <HomeHeroInfo
          name={name}
          books={sceneBooks}
          current={current}
          reading={books[at]}
          onPick={setIndex}
        />
      </Box>
      {status === 'ready' && (
        <Box
          component="p"
          sx={{
            display: { xs: 'none', md: 'block' },
            position: 'absolute',
            left: PAGE_X,
            bottom: 20,
            m: 0,
            fontFamily: WW.serif,
            fontSize: 14,
            color: WW.faint,
          }}
        >
          {t('dashboard.hero.hint')}
        </Box>
      )}
    </Box>
  );
};
