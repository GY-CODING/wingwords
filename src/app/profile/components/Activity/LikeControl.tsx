'use client';

import { pressSx, WW } from '@/app/components/ww/tokens';
import { useTranslation } from '@/hooks/useTranslation';
import { Box } from '@mui/material';
import React, { useState } from 'react';

interface LikeControlProps {
  initialLikes: string[];
  /** Who is looking; nobody when logged out. */
  viewerId?: string;
  /** On your own activity the heart shows who liked it instead of liking. */
  isOwn: boolean;
  onToggle: () => Promise<string[] | null>;
  onShowLikes: (likes: string[]) => void;
}

export const LikeControl: React.FC<LikeControlProps> = ({
  initialLikes,
  viewerId,
  isOwn,
  onToggle,
  onShowLikes,
}) => {
  const { t } = useTranslation();
  const [likes, setLikes] = useState(initialLikes);
  const [busy, setBusy] = useState(false);
  const [popped, setPopped] = useState(false);
  const liked = isOwn
    ? likes.length > 0
    : !!viewerId && likes.includes(viewerId);
  const active = isOwn ? likes.length > 0 : !!viewerId;

  const onClick = async () => {
    if (isOwn) return onShowLikes(likes);
    if (!viewerId || busy) return;
    const before = likes;
    setBusy(true);
    setPopped(!liked);
    setLikes(
      liked ? likes.filter((id) => id !== viewerId) : [...likes, viewerId]
    );
    setLikes((await onToggle()) ?? before);
    setBusy(false);
  };

  return (
    <Box
      component="button"
      type="button"
      disabled={!active}
      onClick={onClick}
      aria-pressed={isOwn ? undefined : liked}
      aria-label={
        isOwn
          ? t('activity.likes.show')
          : t('dashboard.feed.likeCount', { count: likes.length })
      }
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 1,
        minWidth: 64,
        minHeight: 44,
        px: 1.75,
        justifyContent: 'center',
        border: 0,
        borderRadius: '14px',
        background: liked ? WW.tint : WW.raised,
        color: liked ? WW.lavender : WW.mute,
        fontFamily: WW.serif,
        fontSize: 16,
        fontVariantNumeric: 'tabular-nums',
        cursor: active ? 'pointer' : 'default',
        ...pressSx,
        ...(!active && { '&:hover': {}, '&:active': {} }),
      }}
    >
      <svg
        className={popped && liked ? 'ww-pop' : undefined}
        width="18"
        height="18"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"
          fill={liked ? 'currentColor' : 'none'}
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
      </svg>
      {likes.length}
    </Box>
  );
};
