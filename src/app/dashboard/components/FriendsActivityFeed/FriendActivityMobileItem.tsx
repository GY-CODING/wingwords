'use client';

import { ActivityIcon } from '@/app/components/atoms/ActivityCard/components/ActivityIcon';
import { getActivityColor, getActivityType } from '@/domain/activity.model';
import { FriendActivity } from '@/hooks/activities/useFriendsActivityFeed';
import {
  formatRelativeDateI18n,
  translateActivityMessage,
} from '@/hooks/activities/utils/activityHelpers';
import { useTranslation } from '@/lib/i18n/I18nProvider';
import { lora } from '@/utils/fonts/fonts';
import { LikeButton } from '../../motion/LikeButton';
import { lateFadeIn } from '../../motion/tokens';
import { Box, Skeleton, Typography } from '@mui/material';
import { motion } from 'framer-motion';
import React from 'react';
import { useActivityLikes } from '@/hooks/activities/useActivityLikes';
import { ActivityAuthorRow } from './ActivityAuthorRow';
import { activityLabel } from '@/hooks/activities/utils/activityLabel';

const MotionBox = motion(Box);

interface FriendActivityMobileItemProps {
  activity: FriendActivity;
  /** true si llega después de la primera carga (página siguiente). */
  animateIn?: boolean;
  currentUserId?: string;
  onActivityClick: (bookId?: string) => void;
  onUserClick: (userId: string) => void;
  onLikeToggle: (
    activityId: string,
    profileId: string
  ) => Promise<string[] | null>;
}

/**
 * Skeleton matching the mobile item layout.
 */
export const FriendActivityMobileItemSkeleton: React.FC = () => (
  <Box
    sx={{
      p: 2,
      borderRadius: 3,
      background: 'rgba(255, 255, 255, 0.02)',
      border: '1px solid rgba(255, 255, 255, 0.05)',
    }}
  >
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1.5 }}>
      <Skeleton
        variant="circular"
        width={32}
        height={32}
        sx={{ bgcolor: 'rgba(255, 255, 255, 0.04)' }}
      />
      <Box sx={{ flex: 1 }}>
        <Skeleton
          variant="text"
          width="50%"
          height={16}
          sx={{ bgcolor: 'rgba(255, 255, 255, 0.04)' }}
        />
        <Skeleton
          variant="text"
          width="30%"
          height={12}
          sx={{ bgcolor: 'rgba(255, 255, 255, 0.04)' }}
        />
      </Box>
    </Box>
    <Skeleton
      variant="text"
      width="85%"
      height={16}
      sx={{ bgcolor: 'rgba(255, 255, 255, 0.04)', mb: 0.5 }}
    />
    <Skeleton
      variant="text"
      width="60%"
      height={16}
      sx={{ bgcolor: 'rgba(255, 255, 255, 0.04)' }}
    />
  </Box>
);

/**
 * Item individual de actividad de amigo para mobile.
 * Diseño limpio y compacto con:
 * - Avatar + username + timestamp
 * - Activity type badge (color-coded chip sutil)
 * - Mensaje de la actividad
 * - Botón de like funcional con optimistic updates
 */
export const FriendActivityMobileItem =
  React.memo<FriendActivityMobileItemProps>(
    ({
      activity,
      animateIn = false,
      currentUserId,
      onActivityClick,
      onUserClick,
      onLikeToggle,
    }) => {
      const { t, locale } = useTranslation();
      const activityType = getActivityType(activity.message);
      const activityColor = getActivityColor(activityType);
      const label = activityLabel(t, activityType, true);

      const { likes, isLiked, isLiking, handleLike } = useActivityLikes(
        activity,
        currentUserId,
        onLikeToggle
      );

      return (
        <MotionBox
          {...(animateIn ? lateFadeIn : { initial: false })}
          sx={{
            p: 2,
            borderRadius: 3,
            background: 'rgba(255, 255, 255, 0.02)',
            border: '1px solid rgba(255, 255, 255, 0.05)',
          }}
        >
          <ActivityAuthorRow
            authorId={activity.userId || activity.profileId}
            username={activity.username}
            picture={activity.userPicture}
            spacing={1.25}
            onUserClick={onUserClick}
          >
            <Box sx={{ flex: 1, minWidth: 0 }}>
              {activity.username ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                  <Typography
                    sx={{
                      fontFamily: lora.style.fontFamily,
                      fontSize: '0.82rem',
                      fontWeight: 600,
                      color: 'rgba(255, 255, 255, 0.9)',
                      lineHeight: 1.2,
                    }}
                  >
                    {activity.username}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: '0.65rem',
                      color: 'rgba(255, 255, 255, 0.3)',
                    }}
                  >
                    · {formatRelativeDateI18n(activity.date, locale)}
                  </Typography>
                </Box>
              ) : (
                <Skeleton
                  variant="text"
                  width="50%"
                  height={16}
                  sx={{ bgcolor: 'rgba(255, 255, 255, 0.04)' }}
                />
              )}
            </Box>

            {/* Activity type mini icon */}
            <ActivityIcon type={activityType} size={16} />
          </ActivityAuthorRow>

          {/* Activity Type Badge */}
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.5,
              px: 1,
              py: 0.3,
              borderRadius: 1.5,
              background: `${activityColor}12`,
              border: `1px solid ${activityColor}20`,
              mb: 1,
            }}
          >
            <Typography
              sx={{
                fontSize: '0.6rem',
                fontWeight: 600,
                color: activityColor,
                letterSpacing: '0.04em',
                textTransform: 'uppercase',
              }}
            >
              {label}
            </Typography>
          </Box>

          {/* Message */}
          <Typography
            onClick={() => onActivityClick(activity.bookId)}
            sx={{
              fontFamily: lora.style.fontFamily,
              fontSize: '0.82rem',
              color: 'rgba(255, 255, 255, 0.7)',
              lineHeight: 1.5,
              mb: 1,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              cursor: activity.bookId ? 'pointer' : 'default',
              WebkitTapHighlightColor: 'transparent',
              transition: 'color 0.15s ease',
              '&:hover': activity.bookId ? { color: '#c084fc' } : {},
              '&:active': activity.bookId ? { color: '#c084fc' } : {},
            }}
          >
            {translateActivityMessage(activity.message, t)}
          </Typography>

          {/* Footer: Like button + count */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
            }}
          >
            <LikeButton
              isLiked={isLiked}
              count={likes.length}
              onClick={handleLike}
              disabled={!currentUserId || isLiking}
              size={16}
              label={t('dashboard.activity.like')}
            />
          </Box>
        </MotionBox>
      );
    }
  );

FriendActivityMobileItem.displayName = 'FriendActivityMobileItem';
