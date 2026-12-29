'use client';

import { useGyCodingUser } from '@/contexts/GyCodingUserContext';
import HardcoverBook from '@/domain/HardcoverBook';
import { useFriendsActivityFeed } from '@/hooks/activities/useFriendsActivityFeed';
import useLibrary from '@/hooks/books/useLibrary';
import { useBookCovers } from '@/hooks/books/useBookCovers';
import { getBookDisplayData } from '@/hooks/useBookDisplay';
import { EBookStatus } from '@gycoding/nebula';
import { useRouter } from 'next/navigation';
import React, { useMemo } from 'react';
import { DashboardView } from './components/DashboardView';

/**
 * Dashboard Page - Componente padre optimizado
 *
 * Centraliza todas las peticiones de datos:
 * - useMergedBooksIncremental: obtiene todos los libros del usuario
 * - useFriendsActivityFeed: obtiene actividades de amigos
 *
 * Calcula stats en memoria y pasa datos por props a componentes hijos
 */
export default function DashboardPage() {
  const { user, isLoading: userLoading } = useGyCodingUser();
  const router = useRouter();

  // 🚀 PETICIÓN 1: Libros del usuario (usa Redux cache con TTL de 5 min)
  const { data: books = [], isLoading: booksLoading } = useLibrary(user?.id);

  // 🚀 PETICIÓN 2: Feed de actividades de amigos (optimizado con JOIN)
  const {
    activities,
    isLoading: activitiesLoading,
    loadMore: activitiesLoadMore,
    hasNext: activitiesHasNext,
    isLoadingMore: activitiesLoadingMore,
    bookIds: activityBookIds,
  } = useFriendsActivityFeed();
  const activityCovers = useBookCovers(activityBookIds);

  // 📊 Calcular libros actualmente en lectura
  const currentlyReadingBooks = useMemo<HardcoverBook[]>(() => {
    if (!books || books.length === 0) return [];

    return books.filter((book) => {
      const displayData = getBookDisplayData(book);
      return displayData?.status === EBookStatus.READING;
    });
  }, [books]);

  // Redirect if no user
  React.useEffect(() => {
    if (!userLoading && !user) {
      router.push('/');
    }
  }, [user, userLoading, router]);

  return (
    <DashboardView
      user={user ?? undefined}
      currentlyReadingBooks={currentlyReadingBooks}
      libraryBooks={books}
      booksLoading={booksLoading || userLoading}
      activities={activities}
      activityCovers={activityCovers}
      activitiesLoading={activitiesLoading}
      activitiesLoadMore={activitiesLoadMore}
      activitiesHasNext={activitiesHasNext}
      activitiesLoadingMore={activitiesLoadingMore}
    />
  );
}
