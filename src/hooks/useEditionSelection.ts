import { rateBook } from '@/app/actions/gy-books/books';
import { useCacheSync } from '@/hooks/cache/useCacheSync';
import { Edition } from '@/domain/HardcoverBook';
import { useUser } from '@/hooks/useUser';
import {
  findEditionById,
  getDisplayDataFromEdition,
} from '@/utils/bookEditionHelpers';
import type { Book } from '@gycoding/nebula';
import { useEffect, useMemo, useState } from 'react';
import { logger } from '@/utils/logger';

interface UseEditionSelectionProps {
  editions: Edition[];
  Book: Book | undefined;
  defaultCoverUrl: string;
  defaultTitle: string;
  onEditionSaved?: (success: boolean, message: string) => void;
}

interface UseEditionSelectionReturn {
  selectedEdition: Edition | null;
  setSelectedEdition: (edition: Edition | null) => void;
  displayTitle: string;
  displayImage: string;
  hasUserSelectedEdition: boolean;
  isSaving: boolean;
  isPreviewMode: boolean;
}

/**
 * Hook personalizado para manejar la selección de ediciones de un libro
 * Inicializa automáticamente la edición basándose en userData.editionId
 */
export function useEditionSelection({
  editions,
  Book,
  defaultCoverUrl,
  defaultTitle,
  onEditionSaved,
}: UseEditionSelectionProps): UseEditionSelectionReturn {
  const { data: user } = useUser();
  const [selectedEdition, setSelectedEdition] = useState<Edition | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const cacheSync = useCacheSync();

  // Determinar si el usuario ya tiene una edición seleccionada en sus datos
  const userEditionId = Book?.userData?.editionId;
  const hasUserSelectedEdition = Boolean(userEditionId);

  // Estados válidos para guardar ediciones
  const validStatuses = ['WANT_TO_READ', 'READING', 'READ'];
  const hasValidStatus =
    Book?.userData?.status &&
    validStatuses.includes(Book.userData.status.toUpperCase());

  // Efecto para inicializar la edición seleccionada basándose en userData
  useEffect(() => {
    if (!userEditionId || !editions.length) {
      // Solo setear null si actualmente no es null (evitar re-renders innecesarios)
      if (selectedEdition !== null) {
        setSelectedEdition(null);
      }
      return;
    }

    const userEdition = findEditionById(editions, userEditionId);
    if (userEdition) {
      // Solo actualizar si cambió
      if (selectedEdition?.id !== userEdition.id) {
        setSelectedEdition(userEdition);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userEditionId, editions.length]); // Usar editions.length en lugar de editions completo

  // Función para manejar el cambio de edición sin auto-guardado
  const handleEditionChange = async (newEdition: Edition | null) => {
    if (!user || isSaving) return;

    // Si no hay libro guardado o no está en estado válido, solo cambiar visualización
    if (!Book?.userData || !hasValidStatus) {
      setSelectedEdition(newEdition);
      return;
    }

    // Solo llegar aquí si el libro está guardado Y en estado válido
    setIsSaving(true);

    try {
      if (Book?.userData && newEdition && hasValidStatus) {
        // Actualizar localmente primero (optimista)
        setSelectedEdition(newEdition);

        // Actualizar la edición en la base de datos
        const savedBook = await rateBook(
          {
            bookId: Book.id,
            rating: Book.userData.rating || 0,
            status: Book.userData.status,
            startDate: Book.userData.startDate || '',
            endDate: Book.userData.endDate || '',
            progress: Book.userData.progress || 0,
            editionId: newEdition.id.toString(),
          },
          { username: user.username, previous: Book.userData }
        );
        await cacheSync.bookSaved({
          id: Book.id,
          userData: savedBook.userData,
        });

        onEditionSaved?.(true, 'Edition updated successfully!');
      } else {
        // Solo cambiar la selección visual sin guardar
        setSelectedEdition(newEdition);
      }
    } catch (error) {
      logger.error(
        'Book edition could not be saved',
        { additionalData: { bookId: Book?.id } },
        error
      );
      onEditionSaved?.(false, 'Error saving edition. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  // Calcular datos de visualización de forma memoizada
  const { title: displayTitle, imageUrl: displayImage } = useMemo(() => {
    return getDisplayDataFromEdition(
      selectedEdition,
      defaultTitle,
      defaultCoverUrl
    );
  }, [selectedEdition, defaultTitle, defaultCoverUrl]);

  // Determinar si estamos en modo preview (no guardado o sin estado válido)
  const isPreviewMode = !Book?.userData || !hasValidStatus;

  return {
    selectedEdition,
    setSelectedEdition: handleEditionChange,
    displayTitle,
    displayImage,
    hasUserSelectedEdition,
    isSaving,
    isPreviewMode,
  };
}
