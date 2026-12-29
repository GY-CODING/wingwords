'use client';

import { ProgressEditor } from '@/app/components/ww/ProgressEditor';
import { WwButton } from '@/app/components/ww/WwButton';
import { WwCover } from '@/app/components/ww/WwCover';
import { displaySx, pressSx, WW } from '@/app/components/ww/tokens';
import HardcoverBook from '@/domain/HardcoverBook';
import { useTranslation } from '@/lib/i18n/I18nProvider';
import { SceneBook } from '@/utils/three/sceneBooks';
import { Box } from '@mui/material';
import React from 'react';
import { greetingKey } from '../../utils/homeData';

interface HomeHeroInfoProps {
  name: string;
  books: SceneBook[];
  current: SceneBook;
  /** The same book with your reading data, to update it. */
  reading: HardcoverBook;
  onPick: (index: number) => void;
}

export const HomeHeroInfo: React.FC<HomeHeroInfoProps> = ({
  name,
  books,
  current,
  reading,
  onPick,
}) => {
  const { t } = useTranslation();
  const greeting = t(
    `dashboard.hero.greeting.${greetingKey(new Date().getHours())}`,
    { name }
  );
  const count =
    books.length === 1
      ? t('dashboard.hero.countOne')
      : t('dashboard.hero.count', { count: books.length });

  return (
    <Box
      className="ww-in"
      sx={{ width: 'min(520px, 100%)', pointerEvents: 'auto' }}
    >
      <Box
        component="p"
        sx={{
          m: '0 0 16px',
          fontFamily: WW.serif,
          fontSize: 19,
          color: WW.soft,
        }}
      >
        {greeting}. {count}
      </Box>
      <Box
        component="h1"
        id="now-title"
        sx={{
          ...displaySx,
          fontSize: { xs: 40, md: 'clamp(44px, 5vw, 68px)' },
          textWrap: 'balance',
        }}
      >
        {current.title}
      </Box>
      <Box
        component="p"
        sx={{
          m: '12px 0 0',
          fontFamily: WW.serif,
          fontSize: 21,
          fontStyle: 'italic',
          color: WW.soft,
        }}
      >
        {current.author}
      </Box>

      <Box sx={{ mt: 4 }}>
        <ProgressEditor key={current.id} book={reading} size="lg" />
      </Box>
      <WwButton
        href={`/books/${current.id}`}
        variant="outline"
        sx={{ mt: 2.5 }}
      >
        {t('dashboard.hero.open')}
      </WwButton>

      {books.length > 1 && (
        <Box
          role="group"
          aria-label={t('dashboard.hero.switch')}
          sx={{ display: 'flex', gap: 1.5, mt: 4.5, flexWrap: 'wrap' }}
        >
          {books.map((book, i) => {
            const on = book.id === current.id;
            return (
              <Box
                key={book.id}
                component="button"
                type="button"
                aria-pressed={on}
                aria-label={book.title}
                onClick={() => onPick(i)}
                sx={{
                  p: 0,
                  border: `2px solid ${on ? WW.lilac : 'transparent'}`,
                  borderRadius: '8px',
                  background: 'none',
                  cursor: 'pointer',
                  ...pressSx,
                }}
              >
                <WwCover
                  src={book.imageUrl}
                  title={book.title}
                  color={book.color}
                  width={56}
                  radius={6}
                />
              </Box>
            );
          })}
        </Box>
      )}
    </Box>
  );
};
