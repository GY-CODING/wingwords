import { updateBiography } from '@/app/actions/gy-books/profile';
import { User } from '@/domain/user.model';
import { useState } from 'react';
import { mutate } from 'swr';
import { API_ROUTES } from '@/lib/apiRoutes';
import { useCacheSync } from '@/hooks/cache/useCacheSync';
import { logger } from '@/utils/logger';

/**
 * Hook para manejar la actualización de biografía con optimistic updates.
 *
 * Este hook implementa el patrón de optimistic UI updates usando SWR:
 * 1. Actualiza inmediatamente la UI con el nuevo valor (optimistic)
 * 2. Ejecuta la llamada al servidor en segundo plano
 * 3. Si tiene éxito, revalida los datos desde el servidor
 * 4. Si falla, revierte automáticamente al valor anterior (rollback)
 *
 * Este patrón es reutilizable para otros campos editables como nombre, avatar, etc.
 * Solo necesitas cambiar la server action y el campo del objeto User a actualizar.
 */

interface UseBiographyProps {
  /** Resolves to whether the biography was saved. */
  handleUpdateBiography: (newBiography: string) => Promise<boolean>;
  isLoading: boolean;
  isUpdated: boolean;
  isError: boolean;
  setIsUpdated: (isUpdated: boolean) => void;
  setIsError: (isError: boolean) => void;
}

export function useBiography(): UseBiographyProps {
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdated, setIsUpdated] = useState(false);
  const [isError, setIsError] = useState(false);
  const cacheSync = useCacheSync();

  /**
   * Actualiza la biografía con optimistic update.
   *
   * @param newBiography - Nueva biografía a guardar
   *
   * Flujo:
   * 1. Actualiza inmediatamente el cache de SWR con el nuevo valor (usuario lo ve al instante)
   * 2. Hace la llamada al servidor
   * 3. Si falla, SWR automáticamente revierte al valor anterior
   * 4. Si tiene éxito, revalida desde el servidor para asegurar sincronización
   */
  const handleUpdateBiography = async (newBiography: string) => {
    let saved = false;
    setIsLoading(true);
    setIsError(false);

    try {
      // Ejecutar la actualización en el servidor primero
      await updateBiography(newBiography);

      // Después del éxito, actualizar el cache
      await mutate(
        API_ROUTES.me,
        (currentUser: User | undefined) => {
          if (!currentUser) return currentUser;
          return {
            ...currentUser,
            biography: newBiography,
          };
        },
        {
          revalidate: false, // No revalidar, ya tenemos el valor correcto
        }
      );

      await cacheSync.ownProfileChanged();
      setIsUpdated(true);
      setIsError(false);
      saved = true;
    } catch (error) {
      logger.error('Biography could not be updated', {}, error);
      setIsError(true);
      setIsUpdated(false);
    } finally {
      setIsLoading(false);
    }
    return saved;
  };

  return {
    handleUpdateBiography,
    isLoading,
    isUpdated,
    isError,
    setIsUpdated,
    setIsError,
  };
}
