'use client';

import { WwButton } from '@/app/components/ww/WwButton';
import { displaySx, WW } from '@/app/components/ww/tokens';
import type { UserProfileBook } from '@/domain/user.model';
import { useHallOfFame } from '@/hooks/useHallOfFame';
import { useTranslation } from '@/hooks/useTranslation';
import { toSceneBook } from '@/utils/three/sceneBooks';
import { Box, Skeleton } from '@mui/material';
import React, { useMemo } from 'react';
import { HallQuote } from './HallQuote';
import { HallStage } from './HallStage';

interface ProfileHallOfFameProps {
  userId: string;
  /** The owner's library: it knows the edition and the rating they chose. */
  library: UserProfileBook[];
  libraryLoading: boolean;
  canEdit: boolean;
}

const noteSx = {
  m: 0,
  textAlign: 'center',
  fontFamily: WW.serif,
  fontSize: 18,
  color: WW.soft,
} as const;

export const ProfileHallOfFame: React.FC<ProfileHallOfFameProps> = ({
  userId,
  library,
  libraryLoading,
  canEdit,
}) => {
  const { t } = useTranslation();
  const { isLoading, error, quote, books = [] } = useHallOfFame(userId);

  // The stage is rebuilt when this changes, so it follows the content and not
  // the identity of arrays that SWR and Redux renew on every refresh.
  const found = books.map((book) =>
    toSceneBook(library.find((b) => String(b.id) === String(book.id)) ?? book)
  );
  const signature = JSON.stringify(found);
  const sceneBooks = useMemo(
    () => JSON.parse(signature) as typeof found,
    [signature]
  );
  const waiting = isLoading || libraryLoading;

  return (
    <Box
      component="section"
      id="salon"
      aria-labelledby="hof"
      sx={{ minWidth: 0 }}
    >
      <Box
        component="h2"
        id="hof"
        sx={{
          ...displaySx,
          fontSize: { xs: 40, md: 72 },
          textAlign: 'center',
          mb: { xs: 2.5, md: 3 },
        }}
      >
        {t('profile.nav.hallOfFame')}
      </Box>
      {error ? (
        <Box component="p" role="alert" sx={noteSx}>
          {t('hallOfFame.error.load')}
        </Box>
      ) : waiting ? (
        <Box
          aria-busy="true"
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 3,
            height: { xs: 440, md: 620 },
          }}
        >
          {[150, 210, 150].map((w, i) => (
            <Skeleton
              key={i}
              variant="rounded"
              width={w}
              height={w * 1.5}
              sx={{ bgcolor: WW.surface, borderRadius: '8px', flexShrink: 0 }}
            />
          ))}
        </Box>
      ) : (
        <>
          <HallQuote userId={userId} quote={quote} canEdit={canEdit} />
          {sceneBooks.length > 0 ? (
            <HallStage books={sceneBooks} />
          ) : (
            <Box sx={{ textAlign: 'center', py: 5 }}>
              <Box component="p" sx={{ ...noteSx, mb: 3 }}>
                {t(canEdit ? 'profile.hof.empty' : 'profile.hof.emptyVisitor')}
              </Box>
              {canEdit && (
                <WwButton href="/books" variant="outline">
                  {t('hallOfFame.find')}
                </WwButton>
              )}
            </Box>
          )}
        </>
      )}
    </Box>
  );
};
