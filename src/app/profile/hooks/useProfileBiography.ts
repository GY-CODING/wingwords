import { useState, useCallback } from 'react';
import { useBiography } from '@/hooks/useBiography';
import { User } from '@/domain/user.model';

interface UseProfileBiographyReturn {
  biography: string;
  isEditingBiography: boolean;
  isLoadingBiography: boolean;
  isUpdatedBiography: boolean;
  isErrorBiography: boolean;
  handleBiographyChange: (newBiography: string) => void;
  handleBiographySave: () => Promise<void>;
  handleEditBiography: () => void;
  handleCancelBiography: () => void;
  setIsUpdatedBiography: (value: boolean) => void;
  setIsErrorBiography: (value: boolean) => void;
}

export function useProfileBiography(
  user: User | null
): UseProfileBiographyReturn {
  const {
    handleUpdateBiography,
    setIsUpdated: setIsUpdatedBiography,
    isLoading: isLoadingBiography,
    isUpdated: isUpdatedBiography,
    isError: isErrorBiography,
    setIsError: setIsErrorBiography,
  } = useBiography();

  const [isEditingBiography, setIsEditingBiography] = useState(false);
  const [localBiography, setLocalBiography] = useState('');

  const handleBiographyChange = useCallback((newBiography: string) => {
    setLocalBiography(newBiography);
  }, []);

  const handleBiographySave = useCallback(async () => {
    // Stays in edit mode when the save fails, so the text is not lost.
    if (await handleUpdateBiography(localBiography)) {
      setIsEditingBiography(false);
    }
  }, [localBiography, handleUpdateBiography]);

  const handleEditBiography = useCallback(() => {
    const initialValue = user?.biography || '';
    setLocalBiography(initialValue);
    setIsEditingBiography(true);
  }, [user?.biography]);

  const handleCancelBiography = useCallback(() => {
    setIsEditingBiography(false);
    setIsErrorBiography(false);
  }, [setIsErrorBiography]);

  // Devolvemos el valor correcto según el modo
  // Durante la edición: localBiography
  // Fuera de edición: user?.biography
  const biography = isEditingBiography ? localBiography : user?.biography || '';

  return {
    biography,
    isEditingBiography,
    isLoadingBiography,
    isUpdatedBiography,
    isErrorBiography,
    handleBiographyChange,
    handleBiographySave,
    handleEditBiography,
    handleCancelBiography,
    setIsUpdatedBiography,
    setIsErrorBiography,
  };
}
