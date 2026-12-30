'use client';

import { LikeHeart } from '@/app/components/ww/LikeHeart';
import { useTranslation } from '@/hooks/useTranslation';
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
    <LikeHeart
      count={likes.length}
      liked={liked}
      popped={popped}
      disabled={!active}
      onClick={onClick}
      ariaPressed={isOwn ? undefined : liked}
      label={
        isOwn
          ? t('activity.likes.show')
          : t('dashboard.feed.likeCount', { count: likes.length })
      }
    />
  );
};
