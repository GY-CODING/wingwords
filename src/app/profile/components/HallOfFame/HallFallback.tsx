import { WwCover } from '@/app/components/ww/WwCover';
import { WW } from '@/app/components/ww/tokens';
import type { SceneBook } from '@/utils/three/sceneBooks';
import { Box } from '@mui/material';
import Link from 'next/link';
import React from 'react';

/** Without WebGL the covers stand in a row that can be swiped. */
export const HallFallback: React.FC<{ books: SceneBook[] }> = ({ books }) => (
  <Box
    sx={{
      display: 'flex',
      gap: { xs: 2, md: 4 },
      overflowX: 'auto',
      scrollSnapType: 'x mandatory',
      py: 4,
      '&::before, &::after': { content: '""', m: 'auto' },
    }}
  >
    {books.map((book) => (
      <Box
        key={book.id}
        component={Link}
        href={`/books/${book.id}`}
        sx={{
          flex: '0 0 auto',
          width: { xs: 180, md: 210 },
          scrollSnapAlign: 'center',
          color: WW.ink,
          textDecoration: 'none',
          fontFamily: WW.serif,
          fontSize: 17,
          textAlign: 'center',
        }}
      >
        <WwCover
          src={book.imageUrl}
          title={book.title}
          color={book.color}
          width="100%"
          radius={8}
          sx={{ mb: 2 }}
        />
        {book.title}
      </Box>
    ))}
  </Box>
);
