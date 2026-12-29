'use client';

import { WwCover } from '@/app/components/ww/WwCover';
import { displaySx, WW } from '@/app/components/ww/tokens';
import type { UserProfileBook } from '@/domain/user.model';
import { useTranslation } from '@/hooks/useTranslation';
import { Box } from '@mui/material';
import Link from 'next/link';
import React, { useMemo } from 'react';
import { authorShelves } from '../../utils/readingStats';

const SHOWN = 8;

/** The most read authors, each behind the books that put them there. */
export const AuthorShelves: React.FC<{ books: UserProfileBook[] }> = ({
  books,
}) => {
  const { t } = useTranslation();
  const authors = useMemo(() => authorShelves(books, SHOWN), [books]);
  if (authors.length === 0) return null;

  return (
    <Box>
      <Box
        component="h3"
        sx={{ ...displaySx, fontSize: { xs: 26, md: 34 }, mb: 3 }}
      >
        {t('stats.authorsRead')}
      </Box>
      <Box
        component="ul"
        sx={{
          listStyle: 'none',
          m: 0,
          p: 0,
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(2, minmax(0,1fr))',
            md: 'repeat(4, minmax(0,1fr))',
          },
          gap: { xs: '32px 20px', md: '48px 32px' },
        }}
      >
        {authors.map((author) => (
          <Box
            component="li"
            key={author.name}
            sx={{ minWidth: 0, containerType: 'inline-size' }}
          >
            <Box
              component={author.id ? Link : 'div'}
              href={author.id ? `/authors/${author.id}` : undefined}
              sx={{
                display: 'block',
                color: WW.ink,
                textDecoration: 'none',
                borderRadius: '8px',
                '&:focus-visible': {
                  outline: `2px solid ${WW.lilac}`,
                  outlineOffset: '6px',
                },
                '@media (hover:hover) and (pointer:fine)': {
                  '&:hover .fan': {
                    transform: 'translateX(calc(var(--i) * 4cqw))',
                  },
                },
              }}
            >
              <Box sx={{ display: 'flex' }}>
                {author.covers.map((book, i) => (
                  <Box
                    key={book.id}
                    className="fan"
                    style={{ '--i': i } as React.CSSProperties}
                    sx={{
                      width: '42cqw',
                      flexShrink: 0,
                      ml: i === 0 ? 0 : '-31cqw',
                      position: 'relative',
                      zIndex: author.covers.length - i,
                      boxShadow: '8px 6px 20px rgba(0,0,0,.45)',
                      transition: `transform .3s ${WW.ease}`,
                    }}
                  >
                    <WwCover
                      src={book.imageUrl}
                      title={book.title}
                      color={book.color}
                      width="100%"
                    />
                  </Box>
                ))}
              </Box>
              <Box
                sx={{
                  mt: 2,
                  fontFamily: WW.serif,
                  fontSize: { xs: 17, md: 20 },
                  fontWeight: 600,
                  lineHeight: 1.25,
                }}
              >
                {author.name}
              </Box>
              <Box sx={{ fontFamily: WW.serif, fontSize: 16, color: WW.mute }}>
                {t(
                  author.count === 1
                    ? 'lists.card.books'
                    : 'lists.card.books.plural',
                  { count: author.count }
                )}
              </Box>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
};
