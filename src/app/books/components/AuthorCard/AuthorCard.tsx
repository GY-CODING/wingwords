'use client';

import { AuthorSearchResult } from '@/app/actions/book/queryAuthors';
import { WwAvatar } from '@/app/components/ww/WwAvatar';
import { pressSx, WW } from '@/app/components/ww/tokens';
import { useTranslation } from '@/lib/i18n/I18nProvider';
import { Box } from '@mui/material';
import Link from 'next/link';

interface AuthorCardProps {
  author: AuthorSearchResult;
}

export function AuthorCard({ author }: AuthorCardProps) {
  const { t } = useTranslation();
  return (
    <Box
      component={Link}
      href={`/authors/${author.id}`}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2,
        p: 3,
        height: '100%',
        boxSizing: 'border-box',
        borderRadius: '24px',
        textAlign: 'center',
        textDecoration: 'none',
        fontFamily: WW.serif,
        ...pressSx,
        '&:hover': { background: WW.surface },
        '&:focus-visible': { outline: `2px solid ${WW.lilac}` },
      }}
    >
      <WwAvatar name={author.name} src={author.image?.url} size={128} />
      <Box>
        <Box
          component="h3"
          sx={{ m: 0, fontSize: 20, fontWeight: 600, color: WW.ink }}
        >
          {author.name}
        </Box>
        <Box sx={{ mt: 0.5, fontSize: 16, color: WW.mute }}>
          {author.booksCount > 0
            ? `${author.booksCount} ${author.booksCount !== 1 ? t('library.author.books.plural') : t('library.author.books')}`
            : t('library.author.label')}
        </Box>
      </Box>
    </Box>
  );
}
