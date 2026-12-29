import { EBookStatus } from '@gycoding/nebula';
import { useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { ProfileFilters, ProfileFiltersActions } from '../utils/profileTypes';
import { ProfileURLHelpers } from '../utils/urlHelpers';

/**
 * Hook para manejar filtros de libros en el perfil
 *
 * @param basePath - Ruta base para la navegación (default: '/profile')
 *                   Ejemplo: '/profile' para perfil propio, '/users/[id]' para perfil ajeno
 */
export function useProfileFilters(
  basePath: string = '/profile'
): ProfileFilters & ProfileFiltersActions {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Inicializar filtros desde URL
  const initialFilters = ProfileURLHelpers.parseFiltersFromURL(searchParams);

  const [statusFilter, setStatusFilter] = useState(initialFilters.status);
  const [authorFilter, setAuthorFilter] = useState(initialFilters.author);
  const [seriesFilter, setSeriesFilter] = useState(initialFilters.series);
  const [ratingFilter, setRatingFilter] = useState(initialFilters.rating);
  const [search, setSearch] = useState(initialFilters.search);
  const [orderBy, setOrderBy] = useState(initialFilters.orderBy);
  const [orderDirection, setOrderDirection] = useState(
    initialFilters.orderDirection
  );

  // Función para actualizar URL usando el basePath correcto
  const updateUrl = useCallback(
    (filters: Partial<ProfileFilters>) => {
      const urlParams = ProfileURLHelpers.buildURLFromFilters(
        filters,
        searchParams
      );
      router.replace(`${basePath}?${urlParams}`, { scroll: false });
    },
    [searchParams, router, basePath]
  );

  // Handlers para cada filtro
  const handleStatusFilterChange = useCallback(
    (newStatus: EBookStatus | null) => {
      setStatusFilter(newStatus);
      updateUrl({
        status: newStatus,
        author: authorFilter,
        series: seriesFilter,
        rating: ratingFilter,
        search,
        orderBy,
        orderDirection,
      });
    },
    [
      authorFilter,
      seriesFilter,
      ratingFilter,
      search,
      orderBy,
      orderDirection,
      updateUrl,
    ]
  );

  const handleAuthorFilterChange = useCallback(
    (newAuthor: string) => {
      setAuthorFilter(newAuthor);
      updateUrl({
        status: statusFilter,
        author: newAuthor,
        series: seriesFilter,
        rating: ratingFilter,
        search,
        orderBy,
        orderDirection,
      });
    },
    [
      statusFilter,
      seriesFilter,
      ratingFilter,
      search,
      orderBy,
      orderDirection,
      updateUrl,
    ]
  );

  const handleSeriesFilterChange = useCallback(
    (newSeries: string) => {
      setSeriesFilter(newSeries);
      updateUrl({
        status: statusFilter,
        author: authorFilter,
        series: newSeries,
        rating: ratingFilter,
        search,
        orderBy,
        orderDirection,
      });
    },
    [
      statusFilter,
      authorFilter,
      ratingFilter,
      search,
      orderBy,
      orderDirection,
      updateUrl,
    ]
  );

  const handleRatingFilterChange = useCallback(
    (newRating: number) => {
      setRatingFilter(newRating);
      updateUrl({
        status: statusFilter,
        author: authorFilter,
        series: seriesFilter,
        rating: newRating,
        search,
        orderBy,
        orderDirection,
      });
    },
    [
      statusFilter,
      authorFilter,
      seriesFilter,
      search,
      orderBy,
      orderDirection,
      updateUrl,
    ]
  );

  const handleSearchChange = useCallback(
    (newSearch: string) => {
      setSearch(newSearch);
      updateUrl({
        status: statusFilter,
        author: authorFilter,
        series: seriesFilter,
        rating: ratingFilter,
        search: newSearch,
        orderBy,
        orderDirection,
      });
    },
    [
      statusFilter,
      authorFilter,
      seriesFilter,
      ratingFilter,
      orderBy,
      orderDirection,
      updateUrl,
    ]
  );

  const handleOrderByChange = useCallback(
    (newOrderBy: string) => {
      setOrderBy(newOrderBy);
      updateUrl({
        status: statusFilter,
        author: authorFilter,
        series: seriesFilter,
        rating: ratingFilter,
        search,
        orderBy: newOrderBy,
        orderDirection,
      });
    },
    [
      statusFilter,
      authorFilter,
      seriesFilter,
      ratingFilter,
      search,
      orderDirection,
      updateUrl,
    ]
  );

  const handleOrderDirectionChange = useCallback(
    (newDirection: 'asc' | 'desc') => {
      setOrderDirection(newDirection);
      updateUrl({
        status: statusFilter,
        author: authorFilter,
        series: seriesFilter,
        rating: ratingFilter,
        search,
        orderBy,
        orderDirection: newDirection,
      });
    },
    [
      statusFilter,
      authorFilter,
      seriesFilter,
      ratingFilter,
      search,
      orderBy,
      updateUrl,
    ]
  );

  // One URL change: clearing filter by filter wrote the old ones back.
  const handleClearFilters = useCallback(() => {
    setStatusFilter(null);
    setAuthorFilter('');
    setSeriesFilter('');
    setRatingFilter(0);
    setSearch('');
    updateUrl({
      status: null,
      author: '',
      series: '',
      rating: 0,
      search: '',
      orderBy,
      orderDirection,
    });
  }, [orderBy, orderDirection, updateUrl]);

  // Sincronizar con cambios en URL (navegación del navegador)
  useEffect(() => {
    const currentUrlStatus = searchParams.get('status');
    const newStatus =
      currentUrlStatus &&
      Object.values(EBookStatus).includes(currentUrlStatus as EBookStatus)
        ? (currentUrlStatus as EBookStatus)
        : null;

    if (newStatus !== statusFilter) {
      setStatusFilter(newStatus);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]); // Intencionalmente omitimos statusFilter para evitar loops infinitos

  return {
    status: statusFilter,
    author: authorFilter,
    series: seriesFilter,
    rating: ratingFilter,
    search,
    orderBy,
    orderDirection,
    handleStatusFilterChange,
    handleAuthorFilterChange,
    handleSeriesFilterChange,
    handleRatingFilterChange,
    handleSearchChange,
    handleOrderByChange,
    handleOrderDirectionChange,
    handleClearFilters,
  };
}
