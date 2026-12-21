import { useState } from 'react';
import { setHallOfFameQuote } from '@/app/actions/gy-books/profile';
import { useProfileCache } from './useProfile';

interface UseUpdateHallOfFameReturn {
  handleUpdateHallOfFame: (quote: string) => Promise<void>;
  isLoading: boolean;
  isUpdated: boolean;
  isError: boolean;
  setIsUpdated: (isUpdated: boolean) => void;
  setIsError: (isError: boolean) => void;
}

export function useUpdateHallOfFame(
  profileId: string
): UseUpdateHallOfFameReturn {
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdated, setIsUpdated] = useState(false);
  const [isError, setIsError] = useState(false);
  const profileCache = useProfileCache();

  const handleUpdateHallOfFame = async (quote: string): Promise<void> => {
    setIsLoading(true);
    setIsError(false);
    setIsUpdated(false);
    await profileCache.update(profileId, (profile) => ({
      ...profile,
      hallOfFame: { ...profile.hallOfFame, quote },
    }));
    try {
      await setHallOfFameQuote(quote);
      setIsUpdated(true);
    } catch (error) {
      setIsError(true);
      throw error;
    } finally {
      await profileCache.revalidate(profileId);
      setIsLoading(false);
    }
  };

  return {
    handleUpdateHallOfFame,
    isLoading,
    isUpdated,
    isError,
    setIsUpdated,
    setIsError,
  };
}
