'use client';

import { WwStars } from '@/app/components/ww/WwStars';
import { displaySx, WW } from '@/app/components/ww/tokens';
import { useLazyScene } from '@/hooks/three/useLazyScene';
import { useTranslation } from '@/hooks/useTranslation';
import type { HallScene } from '@/lib/three/hallScene';
import type { SceneBook } from '@/utils/three/sceneBooks';
import { Box } from '@mui/material';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { HallArrow } from './HallArrow';
import { HallFallback } from './HallFallback';

/** The books on their stage, with the middle one named below. */
export const HallStage: React.FC<{ books: SceneBook[] }> = ({ books }) => {
  const { t } = useTranslation();
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const openBook = (i: number) => router.push(`/books/${books[i].id}`);

  const { canvasRef, sceneRef, status } = useLazyScene<HallScene>(
    async (canvas) => {
      const { mountHallScene } = await import('@/lib/three/hallScene');
      return mountHallScene(canvas, books, {
        font: WW.serif,
        onShown: setIndex,
        onOpen: openBook,
      });
    },
    [books]
  );
  const current = books[index] ?? books[0];

  const onKeyDown = (e: React.KeyboardEvent) => {
    const act = {
      ArrowLeft: () => sceneRef.current?.step(-1),
      ArrowRight: () => sceneRef.current?.step(1),
      Enter: () => sceneRef.current?.open(),
    }[e.key];
    if (!act || e.target !== e.currentTarget) return;
    e.preventDefault();
    act();
  };

  if (status === 'failed') return <HallFallback books={books} />;

  return (
    <Box
      role="group"
      tabIndex={0}
      aria-roledescription={t('hallOfFame.carousel')}
      aria-label={t('hallOfFame.title')}
      onKeyDown={onKeyDown}
      sx={{
        position: 'relative',
        // Full bleed: the light has to reach the edges of the screen.
        width: '100vw',
        ml: 'calc(50% - 50vw)',
        '&:focus-visible': {
          outline: `2px solid ${WW.lilac}`,
          outlineOffset: '-4px',
        },
      }}
    >
      <Box
        sx={{
          position: 'relative',
          height: { xs: 440, md: 'clamp(440px, 58vh, 680px)' },
          maskImage:
            'linear-gradient(180deg, transparent, #000 12%, #000 86%, transparent)',
        }}
      >
        <Box
          component="canvas"
          ref={canvasRef}
          aria-hidden="true"
          sx={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            display: 'block',
            cursor: 'grab',
            // Sideways drags turn the ring; vertical ones still scroll.
            touchAction: 'pan-y',
            userSelect: 'none',
            opacity: status === 'ready' ? 1 : 0,
            transition: 'opacity .6s',
            '&:active': { cursor: 'grabbing' },
          }}
        />
      </Box>
      <Box
        sx={{
          position: 'relative',
          mt: { xs: -5, md: -8 },
          px: 2,
          display: 'grid',
          gridTemplateColumns: {
            xs: '44px minmax(0,1fr) 44px',
            md: '56px minmax(0,560px) 56px',
          },
          justifyContent: 'center',
          alignItems: 'center',
          gap: { xs: 1, md: 3 },
        }}
      >
        <HallArrow
          side="left"
          label={t('hallOfFame.prev')}
          hidden={books.length < 2}
          onClick={() => sceneRef.current?.step(-1)}
        />
        <Box aria-live="polite" sx={{ textAlign: 'center', minHeight: 132 }}>
          <Box
            key={current.id}
            sx={{
              '@keyframes hallName': {
                from: { opacity: 0, transform: 'translateY(10px)' },
              },
              animation: `hallName .28s ${WW.ease}`,
              '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
            }}
          >
            <Box
              component="button"
              type="button"
              onClick={() => sceneRef.current?.open()}
              sx={{
                ...displaySx,
                fontSize: { xs: 24, md: 34 },
                lineHeight: 1.25,
                background: 'none',
                border: 0,
                p: '0 0 4px',
                cursor: 'pointer',
                textWrap: 'balance',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden',
                mx: 'auto',
                '&:hover': { color: WW.lavender },
                '&:focus-visible': {
                  outline: `2px solid ${WW.lilac}`,
                  outlineOffset: '4px',
                },
              }}
            >
              {current.title}
            </Box>
            <Box
              component="p"
              sx={{
                m: '8px 0 10px',
                fontFamily: WW.serif,
                fontSize: 17,
                color: WW.soft,
              }}
            >
              {current.author}
            </Box>
            {current.rating > 0 && (
              <WwStars
                value={current.rating}
                size={20}
                label={t('ww.rating.of5', { rating: current.rating })}
              />
            )}
          </Box>
        </Box>
        <HallArrow
          side="right"
          label={t('hallOfFame.next')}
          hidden={books.length < 2}
          onClick={() => sceneRef.current?.step(1)}
        />
      </Box>
      {books.length > 1 && (
        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 1.5 }}>
          {books.map((book, i) => (
            <Box
              key={book.id}
              component="button"
              type="button"
              aria-label={book.title}
              aria-current={i === index || undefined}
              onClick={() => sceneRef.current?.goTo(i)}
              sx={{
                width: 40,
                height: 32,
                p: 0,
                border: 0,
                background: 'none',
                cursor: 'pointer',
                display: 'grid',
                placeItems: 'center',
                '&::before': {
                  content: '""',
                  width: 28,
                  height: 5,
                  borderRadius: '3px',
                  background: i === index ? WW.ink : WW.lineStrong,
                  transform: i === index ? 'none' : 'scaleX(.4)',
                  transition: `transform .3s ${WW.ease}, background-color .3s`,
                },
                '&:focus-visible': { outline: `2px solid ${WW.lilac}` },
              }}
            />
          ))}
        </Box>
      )}
    </Box>
  );
};
