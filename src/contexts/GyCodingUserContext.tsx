'use client';

import React, { createContext, useContext, useEffect, useMemo } from 'react';
import { User } from '@/domain/user.model';
import useSWR from 'swr';
import { fetchSessionUser } from '@/hooks/useUser';
import { librarySnapshot } from '@/hooks/books/librarySnapshot';
import { API_ROUTES } from '@/lib/apiRoutes';

interface GyCodingUserContextType {
  user: User | null;
  isLoading: boolean;
  error: Error | null;
}

const GyCodingUserContext = createContext<GyCodingUserContextType>({
  user: null,
  isLoading: true,
  error: null,
});

export const useGyCodingUser = () => useContext(GyCodingUserContext);

export const GyCodingUserProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const {
    data: user,
    isLoading,
    error,
  } = useSWR(API_ROUTES.me, fetchSessionUser, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
    dedupingInterval: 5000,
    errorRetryCount: 3,
  });

  // `null` is "nobody is logged in"; while loading or on error it is undefined.
  useEffect(() => {
    if (user === null) librarySnapshot.clear();
  }, [user]);

  const contextValue = useMemo(
    () => ({ user: user || null, isLoading, error }),
    [user, isLoading, error]
  );

  return (
    <GyCodingUserContext.Provider value={contextValue}>
      {children}
    </GyCodingUserContext.Provider>
  );
};
