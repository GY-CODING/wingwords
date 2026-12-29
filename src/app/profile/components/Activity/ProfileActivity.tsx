'use client';

import { BackToTopButton } from '@/app/components/atoms/BackToTopButton';
import { ActivityLikesDialog } from '@/app/components/molecules/ActivityLikesDialog';
import { WwButton } from '@/app/components/ww/WwButton';
import { displaySx, WW } from '@/app/components/ww/tokens';
import { useGyCodingUser } from '@/contexts/GyCodingUserContext';
import type { UserProfileBook } from '@/domain/user.model';
import { useActivityLike } from '@/hooks/activities/useActivityLike';
import { useHardcoverBatch } from '@/hooks/books/useHardcoverBatch';
import { useActivities } from '@/hooks/useActivities';
import { useTranslation } from '@/hooks/useTranslation';
import { toSceneBook } from '@/utils/three/sceneBooks';
import { Box, Skeleton } from '@mui/material';
import type { UUID } from 'crypto';
import React, { useMemo, useState } from 'react';
import { activityMonths } from '../../utils/activityMonths';
import { EmptyShelf } from '@/app/components/ww/EmptyShelf';
import { ActivityEntry } from './ActivityEntry';
import { LikeControl } from './LikeControl';

const PAGE = 30;

interface ProfileActivityProps {
  profileId: UUID;
  username: string;
  /** The owner's library: it knows the edition they chose. */
  library: UserProfileBook[];
}

/** The diary of a reader, month by month, with the month in view on the left. */
export const ProfileActivity: React.FC<ProfileActivityProps> = ({
  profileId,
  username,
  library,
}) => {
  const { t, locale } = useTranslation();
  const { user } = useGyCodingUser();
  const { toggleLike } = useActivityLike();
  const { data: activities = [], isLoading } = useActivities(profileId);
  const [shown, setShown] = useState(PAGE);
  const [likes, setLikes] = useState<string[]>([]);
  const [likesOpen, setLikesOpen] = useState(false);

  const visible = useMemo(
    () => activities.slice(0, shown),
    [activities, shown]
  );
  const ids = useMemo(
    () => [...new Set(visible.map((a) => a.bookId).filter(Boolean))],
    [visible]
  );
  const { data: batch } = useHardcoverBatch(ids);
  const books = useMemo(
    () =>
      new Map(
        [...(batch ?? []), ...library]
          .filter(Boolean)
          .map((b) => [String(b.id), toSceneBook(b)])
      ),
    [batch, library]
  );
  const months = useMemo(() => activityMonths(visible), [visible]);
  const isOwn = !!user?.id && user.id === profileId;

  if (isLoading)
    return (
      <Box aria-busy="true" sx={{ display: 'grid', gap: 1.5 }}>
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton
            key={i}
            variant="rounded"
            height={170}
            sx={{ bgcolor: WW.surface, borderRadius: '24px' }}
          />
        ))}
      </Box>
    );
  if (activities.length === 0)
    return (
      <EmptyShelf
        title={t('activity.empty.title')}
        text={t('activity.empty.subtitle')}
      />
    );

  return (
    <Box>
      <Box sx={{ display: 'grid', gap: { xs: 5, md: 8 } }}>
        {months.map((month) => (
          <Box
            key={month.key}
            component="section"
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'minmax(0,1fr)',
                md: '240px minmax(0,1fr)',
              },
              gap: { xs: 2, md: 5 },
            }}
          >
            <Box
              component="h3"
              sx={{
                ...displaySx,
                position: { md: 'sticky' },
                top: 160,
                alignSelf: 'start',
                fontSize: { xs: 28, md: 40 },
                '&::first-letter': { textTransform: 'uppercase' },
              }}
            >
              {month.date.toLocaleDateString(locale, { month: 'long' })}
              <Box
                component="span"
                sx={{
                  display: { xs: 'inline', md: 'block' },
                  ml: { xs: 1, md: 0 },
                  color: WW.mute,
                  fontWeight: 400,
                }}
              >
                {month.date.getFullYear()}
              </Box>
            </Box>
            <Box sx={{ display: 'grid', gap: 1.5, minWidth: 0 }}>
              {month.entries.map((entry) => (
                <ActivityEntry
                  key={entry.activityId}
                  activity={entry}
                  username={username}
                  book={books.get(entry.bookId)}
                >
                  <LikeControl
                    initialLikes={entry.likes}
                    viewerId={user?.id}
                    isOwn={isOwn}
                    onToggle={() => toggleLike(entry.activityId, profileId)}
                    onShowLikes={(who) => {
                      setLikes(who);
                      setLikesOpen(true);
                    }}
                  />
                </ActivityEntry>
              ))}
            </Box>
          </Box>
        ))}
      </Box>
      {activities.length > shown && (
        <Box sx={{ textAlign: 'center', mt: 5 }}>
          <WwButton variant="outline" onClick={() => setShown((n) => n + PAGE)}>
            {t('activity.more')}
          </WwButton>
        </Box>
      )}
      <BackToTopButton />
      <ActivityLikesDialog
        open={likesOpen}
        likes={likes}
        onClose={() => setLikesOpen(false)}
      />
    </Box>
  );
};
