'use client';

import { ProgressEditor } from '@/app/components/ww/ProgressEditor';
import { WwAvatar } from '@/app/components/ww/WwAvatar';
import { WwBone } from '@/app/components/ww/WwBone';
import { WwButton } from '@/app/components/ww/WwButton';
import { cardSx, WW } from '@/app/components/ww/tokens';
import HardcoverBook from '@/domain/HardcoverBook';
import { FriendActivity } from '@/hooks/activities/useFriendsActivityFeed';
import { useTranslation } from '@/lib/i18n/I18nProvider';
import { toSceneBook } from '@/utils/three/sceneBooks';
import { Box } from '@mui/material';
import Link from 'next/link';
import React, { useMemo, useState } from 'react';
import { friendsOnBook } from '../../utils/homeData';
import { ReadingPedestal } from './ReadingPedestal';

const textSx = { m: 0, fontFamily: WW.serif, color: WW.soft } as const;

/** The book you are on, what friends did with it, and your progress to update. */
export const HomeReading: React.FC<{
  books: HardcoverBook[];
  activities: FriendActivity[];
  isLoading: boolean;
}> = ({ books, activities, isLoading }) => {
  const { t } = useTranslation();
  const sceneBooks = useMemo(
    () =>
      books.map((book) => ({
        ...toSceneBook(book),
        synopsis: book.description?.replace(/<[^>]+>/g, '') ?? '',
      })),
    [books]
  );
  const [index, setIndex] = useState(0);
  const [preview, setPreview] = useState(0);
  // Finishing a book takes it off the list while its index is still chosen.
  const at = Math.min(index, sceneBooks.length - 1);
  const current = sceneBooks[at];

  const friends = useMemo(
    () => (current ? friendsOnBook(activities, current.id, 2) : []),
    [activities, current]
  );

  if (isLoading && !current) {
    return (
      <Box
        aria-busy="true"
        sx={{ ...cardSx, p: 3.5, display: 'flex', flexDirection: 'column' }}
      >
        <WwBone w={150} h={24} />
        <WwBone
          w={156}
          r={6}
          sx={{ aspectRatio: '2 / 3', mt: 5, mx: 'auto' }}
        />
        <WwBone w={230} h={22} r="50%" sx={{ mt: 1.5, mb: 5, mx: 'auto' }} />
        <WwBone w="70%" h={28} />
        <WwBone w="45%" h={17} sx={{ mt: 1.25 }} />
        <WwBone w={150} h={30} sx={{ mt: 2.5 }} />
        <WwBone h={8} r={4} sx={{ mt: 2 }} />
      </Box>
    );
  }

  const heading = (
    <Box
      component="h2"
      id="now-title"
      sx={{ ...textSx, fontWeight: 600, fontSize: 24, color: WW.ink }}
    >
      {current ? t('dashboard.reading.title') : t('dashboard.hero.emptyTitle')}
    </Box>
  );
  if (!current) {
    return (
      <Box
        component="section"
        aria-labelledby="now-title"
        sx={{ ...cardSx, p: 3.5 }}
      >
        {heading}
        <Box
          component="p"
          sx={{ ...textSx, m: '10px 0 20px', fontSize: 17, lineHeight: 1.45 }}
        >
          {t('dashboard.hero.emptyLead')}
        </Box>
        <WwButton href="/books">{t('dashboard.hero.emptyAction')}</WwButton>
      </Box>
    );
  }

  return (
    <Box
      component="section"
      aria-labelledby="now-title"
      sx={{ ...cardSx, p: 3.5, overflow: 'hidden' }}
    >
      {heading}
      <ReadingPedestal
        books={sceneBooks}
        selected={at}
        onSelect={setIndex}
        progress={preview}
      />
      <Box
        component={Link}
        href={`/books/${current.id}`}
        sx={{
          position: 'relative',
          display: 'block',
          fontFamily: WW.serif,
          fontSize: 26,
          fontWeight: 600,
          lineHeight: 1.15,
          color: WW.ink,
          textDecoration: 'none',
          overflowWrap: 'anywhere',
          '&:hover': { color: WW.lavender },
        }}
      >
        {current.title}
      </Box>
      <Box
        component="p"
        sx={{ ...textSx, m: '6px 0 18px', fontSize: 17, fontStyle: 'italic' }}
      >
        {current.author}
      </Box>
      <ProgressEditor
        key={current.id}
        book={books[at]}
        onPreview={setPreview}
      />
      {friends.map((friend) => (
        <Box
          key={friend.id}
          component={Link}
          href={`/users/${friend.id}`}
          sx={{
            ...textSx,
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            mt: 1.75,
            fontSize: 16,
            textDecoration: 'none',
            '&:hover': { color: WW.ink },
          }}
        >
          <WwAvatar name={friend.name} src={friend.picture} size={32} />
          {t(
            friend.done
              ? 'dashboard.reading.friendRead'
              : 'dashboard.reading.friendReading',
            { name: friend.name }
          )}
        </Box>
      ))}
    </Box>
  );
};
