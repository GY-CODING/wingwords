'use client';
import { useState } from 'react';
import { useSWRConfig } from 'swr';
import {
  removeFriend,
  sendFriendRequest,
} from '@/app/actions/gy-books/friends';
import { useCacheSync } from '@/hooks/cache/useCacheSync';
import { useFriends } from '@/hooks/useFriends';
import { API_ROUTES } from '@/lib/apiRoutes';

interface UseAddFriendReturn {
  isFriend: boolean;
  isAdding: boolean;
  isSuccess: boolean;
  isError: boolean;
  isRemoving: boolean;
  isRemoveSuccess: boolean;
  isRemoveError: boolean;
  handleAddFriend: () => Promise<void>;
  handleRemoveFriend: () => Promise<void>;
  setIsSuccess: (v: boolean) => void;
  setIsError: (v: boolean) => void;
  setIsRemoveSuccess: (v: boolean) => void;
  setIsRemoveError: (v: boolean) => void;
}

export function useAddFriend(targetUserId: string): UseAddFriendReturn {
  const { data: friends } = useFriends();
  const { mutate } = useSWRConfig();
  const cacheSync = useCacheSync();

  const [isAdding, setIsAdding] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isError, setIsError] = useState(false);

  const [isRemoving, setIsRemoving] = useState(false);
  const [isRemoveSuccess, setIsRemoveSuccess] = useState(false);
  const [isRemoveError, setIsRemoveError] = useState(false);

  const isFriend =
    friends?.some((friend) => friend.id === targetUserId) ?? false;

  const handleAddFriend = async () => {
    if (isFriend || isAdding) return;
    setIsAdding(true);
    setIsError(false);
    try {
      await sendFriendRequest(targetUserId);
      setIsSuccess(true);
      mutate(API_ROUTES.friends);
    } catch {
      setIsError(true);
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemoveFriend = async () => {
    if (!isFriend || isRemoving) return;
    setIsRemoving(true);
    setIsRemoveError(false);
    try {
      await removeFriend(targetUserId);
      setIsRemoveSuccess(true);
      await cacheSync.friendshipChanged(targetUserId);
    } catch {
      setIsRemoveError(true);
    } finally {
      setIsRemoving(false);
    }
  };

  return {
    isFriend,
    isAdding,
    isSuccess,
    isError,
    isRemoving,
    isRemoveSuccess,
    isRemoveError,
    handleAddFriend,
    handleRemoveFriend,
    setIsSuccess,
    setIsError,
    setIsRemoveSuccess,
    setIsRemoveError,
  };
}
