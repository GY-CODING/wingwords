'use client';

import { ProgressEditor } from '@/app/components/ww/ProgressEditor';
import { WwCover } from '@/app/components/ww/WwCover';
import { WwSection } from '@/app/components/ww/WwSection';
import { cardSx, WW } from '@/app/components/ww/tokens';
import type { UserProfileBook } from '@/domain/user.model';
import { useTranslation } from '@/hooks/useTranslation';
import { toSceneBook } from '@/utils/three/sceneBooks';
import { EBookStatus } from '@gycoding/nebula';
import { Box } from '@mui/material';
import Link from 'next/link';
import React from 'react';

/** The books you have open, each with its bar, to move them on from here. */
export const ReadingNow: React.FC<{ books: UserProfileBook[] }> = ({
  books,
}) => {
  const { t } = useTranslation();
  const reading = books.filter(
    (b) => b.userData?.status === EBookStatus.READING
  );
  if (reading.length === 0) return null;
  return (
    <WwSection id="leyendo" title={t('profile.now.title')}>
      <Box
        component="ul"
        sx={{
          listStyle: 'none',
          m: 0,
          p: 0,
          display: 'grid',
          gridTemplateColumns: {
            xs: 'minmax(0,1fr)',
            md: 'repeat(auto-fit, minmax(380px, 1fr))',
          },
          gap: 2,
        }}
      >
        {reading.map((book) => {
          const scene = toSceneBook(book);
          return (
            <Box
              component="li"
              key={book.id}
              sx={{
                ...cardSx,
                display: 'grid',
                gridTemplateColumns: 'auto minmax(0,1fr)',
                gap: { xs: 2, md: 2.5 },
                p: { xs: 2, md: 2.5 },
                fontFamily: WW.serif,
              }}
            >
              <WwCover
                src={scene.imageUrl}
                title={scene.title}
                color={scene.color}
                width={104}
              />
              <Box sx={{ minWidth: 0 }}>
                <Box
                  component={Link}
                  href={`/books/${book.id}`}
                  sx={{
                    display: 'block',
                    fontSize: 20,
                    fontWeight: 600,
                    lineHeight: 1.25,
                    color: WW.ink,
                    textDecoration: 'none',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    '&:hover': { color: WW.lavender },
                  }}
                >
                  {scene.title}
                </Box>
                <Box sx={{ mb: 1.5, fontSize: 16, color: WW.soft }}>
                  {scene.author}
                </Box>
                <ProgressEditor book={book} />
              </Box>
            </Box>
          );
        })}
      </Box>
    </WwSection>
  );
};
