'use client';

import { WwCover } from '@/app/components/ww/WwCover';
import { WW } from '@/app/components/ww/tokens';
import { useLazyScene } from '@/hooks/three/useLazyScene';
import { useTranslation } from '@/lib/i18n/I18nProvider';
import type { PedestalBook, PedestalScene } from '@/lib/three/pedestalScene';
import { SceneBook } from '@/utils/three/sceneBooks';
import { Box } from '@mui/material';
import React, { useEffect } from 'react';

interface ReadingPedestalProps {
  books: (SceneBook & Pick<PedestalBook, 'synopsis'>)[];
  selected: number;
  onSelect: (index: number) => void;
  /** 0..1, also while the bar is being dragged. */
  progress: number;
}

/** The books you are on, as objects to pick up and look at. */
export const ReadingPedestal: React.FC<ReadingPedestalProps> = ({
  books,
  selected,
  onSelect,
  progress,
}) => {
  const { t } = useTranslation();
  const { canvasRef, sceneRef, status } = useLazyScene<PedestalScene>(
    async (canvas) => {
      const { mountPedestalScene } = await import('@/lib/three/pedestalScene');
      return mountPedestalScene(canvas, books, {
        font: WW.serif,
        onPick: onSelect,
      });
    },
    // Saving progress brings new objects for the same books: no need to rebuild.
    [books.map((b) => b.id + b.imageUrl).join()]
  );

  useEffect(() => {
    if (status !== 'ready') return;
    sceneRef.current?.select(selected);
    sceneRef.current?.setProgress(progress);
  }, [status, selected, progress, sceneRef]);

  const current = books[selected];
  return (
    <Box>
      <Box
        sx={{
          position: 'relative',
          height: 340,
          mx: -3.5,
          maskImage:
            'linear-gradient(90deg, transparent, #000 9%, #000 91%, transparent), linear-gradient(180deg, #000 92%, transparent)',
          maskComposite: 'intersect',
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
            touchAction: 'pan-y',
            opacity: status === 'ready' ? 1 : 0,
            transition: 'opacity .5s',
          }}
        />
        {status === 'failed' && (
          <Box sx={{ height: '100%', display: 'grid', placeItems: 'center' }}>
            <WwCover
              src={current.imageUrl}
              title={current.title}
              color={current.color}
              width={180}
              radius={8}
            />
          </Box>
        )}
      </Box>
      {books.length > 1 && (
        <Box
          role="group"
          aria-label={t('dashboard.hero.switch')}
          sx={{ display: 'flex', justifyContent: 'center', mb: 1.5 }}
        >
          {books.map((book, i) => (
            <Box
              key={book.id}
              component="button"
              type="button"
              aria-pressed={i === selected}
              aria-label={book.title}
              onClick={() => onSelect(i)}
              sx={{
                p: '10px 5px',
                border: 0,
                background: 'none',
                cursor: 'pointer',
                borderRadius: '8px',
                '&:focus-visible': { outline: `2px solid ${WW.lilac}` },
                '&::before': {
                  content: '""',
                  display: 'block',
                  width: i === selected ? 26 : 14,
                  height: 5,
                  borderRadius: 3,
                  background: i === selected ? WW.violet : WW.lineStrong,
                  transition: `width .3s ${WW.ease}, background .2s`,
                },
                '&:hover::before': { background: WW.lilac },
              }}
            />
          ))}
        </Box>
      )}
    </Box>
  );
};
