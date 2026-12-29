'use client';

import {
  GyCodingUserProvider,
  useGyCodingUser,
} from '@/contexts/GyCodingUserContext';
import { useUser } from '@/hooks/useUser';
import store from '@/store';
import { getTheme } from '@/styles/theme';
import { ESeverity } from '@/utils/constants/ESeverity';
import { HEADER_HEIGHT_VARS } from '@/utils/layout/bigScreen';
import { ETheme } from '@/utils/constants/theme.enum';
import { Auth0Provider } from '@auth0/nextjs-auth0';
import {
  Box,
  CssBaseline,
  ThemeProvider,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { UUID } from 'crypto';
import { useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import { useFriendRequestsPanel } from './ClientLayout/hooks/useFriendRequestsPanel';
import { useHeaderScroll } from './ClientLayout/hooks/useHeaderScroll';
import AnimatedAlert from './components/atoms/Alert/Alert';
import { WW_AURA } from './components/ww/tokens';
import { WwGlobalStyles } from './components/ww/WwGlobalStyles';

import {
  HEADER_H,
  SiteHeader,
} from './ClientLayout/components/SiteHeader/SiteHeader';
import { FriendRequestsPanel } from './ClientLayout/components/FriendRequestsPanel/FriendRequestsPanel';
import { I18nProvider } from '@/lib/i18n/I18nProvider';
import { SWRConfig } from 'swr';
import {
  BOTTOM_NAV_HEIGHT,
  MobileBottomNav,
} from './ClientLayout/components/MobileBottomNav';
import { FriendRequestWithUser } from '@/domain/friend.model';

const ClientLayoutContent = ({ children }: { children: React.ReactNode }) => {
  useUser(); // Fetch and store profile in Redux
  const { user, isLoading } = useGyCodingUser();
  const [isHydrated, setIsHydrated] = useState(false);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // Custom hooks
  const { scrolled } = useHeaderScroll();
  const friendRequestsPanel = useFriendRequestsPanel(user?.id as UUID);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  return (
    <ThemeProvider theme={getTheme(ETheme.DARK)}>
      <CssBaseline />
      <WwGlobalStyles />
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh',
          // height: ['100dvh', '100vh'],
          // clip, not hidden/auto: it cuts the same but is no scroll container,
          // so sticky children (the profile side column) still stick.
          overflow: 'clip',
          backgroundColor: '#0A0A0A',
          ...HEADER_HEIGHT_VARS,
          // Aura morada fija de la app móvil, detrás de todas las páginas
          position: 'relative',
          isolation: 'isolate',
          '&::before': {
            content: '""',
            position: 'fixed',
            inset: 0,
            zIndex: -1,
            background: WW_AURA,
            pointerEvents: 'none',
          },
        }}
      >
        <SiteHeader
          user={user}
          isLoading={isLoading || !isHydrated}
          scrolled={scrolled}
          friendRequestsCount={friendRequestsPanel.count}
          onFriendRequestsClick={friendRequestsPanel.toggle}
        />

        {/* Friend Requests Panel */}
        <FriendRequestsPanel
          isOpen={friendRequestsPanel.isOpen}
          isLoading={friendRequestsPanel.isLoadingRequests}
          isLoadingUsers={friendRequestsPanel.isLoadingUsers}
          isLoadingManageRequest={friendRequestsPanel.isLoadingManageRequest}
          friendRequestsWithUsers={
            friendRequestsPanel.friendRequestsWithUsers as FriendRequestWithUser[]
          }
          onClose={friendRequestsPanel.close}
          onManageRequest={friendRequestsPanel.handleManageRequest}
        />

        {/* Mobile Bottom Nav */}
        {isMobile && isHydrated && (
          <MobileBottomNav
            friendRequestsCount={friendRequestsPanel.count}
            isLoggedIn={!!user}
          />
        )}

        {/* Main Content */}
        <Box
          suppressHydrationWarning={true}
          sx={{
            pt: { xs: `${HEADER_H.xs}px`, md: `${HEADER_H.md}px` },
            pb: {
              xs: isMobile && isHydrated ? `${BOTTOM_NAV_HEIGHT}px` : 0,
              md: 0,
            },
            flex: 1,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'clip',
          }}
        >
          {children}
        </Box>

        {/* Alerts */}
        <AnimatedAlert
          open={friendRequestsPanel.errorManageRequest}
          onClose={friendRequestsPanel.handleCloseErrorAlert}
          severity={ESeverity.ERROR}
          message="Error managing request"
        />
        <AnimatedAlert
          open={friendRequestsPanel.isSuccessManageRequest}
          onClose={friendRequestsPanel.handleCloseSuccessAlert}
          severity={ESeverity.SUCCESS}
          message="Request managed successfully"
        />
      </Box>
    </ThemeProvider>
  );
};

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Provider store={store}>
      <I18nProvider>
        <SWRConfig
          value={{
            revalidateOnFocus: false,
            revalidateOnReconnect: false,
            shouldRetryOnError: false,
            dedupingInterval: 10000,
            keepPreviousData: true,
          }}
        >
          <Auth0Provider>
            <GyCodingUserProvider>
              <ClientLayoutContent>{children}</ClientLayoutContent>
            </GyCodingUserProvider>
          </Auth0Provider>
        </SWRConfig>
      </I18nProvider>
    </Provider>
  );
}
