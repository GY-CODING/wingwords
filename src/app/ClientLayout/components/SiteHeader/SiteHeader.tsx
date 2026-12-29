'use client';

import { LocaleSwitcher } from '@/app/components/atoms/LocaleSwitcher/LocaleSwitcher';
import Profile from '@/app/components/organisms/Profile';
import { pressSx, PAGE_X, WW } from '@/app/components/ww/tokens';
import { WwButton } from '@/app/components/ww/WwButton';
import { User } from '@/domain/user.model';
import { useTranslation } from '@/lib/i18n/I18nProvider';
import InboxIcon from '@mui/icons-material/Inbox';
import { Box } from '@mui/material';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import React, { useState } from 'react';

interface SiteHeaderProps {
  user: User | null;
  isLoading: boolean;
  scrolled: boolean;
  friendRequestsCount: number;
  onFriendRequestsClick: () => void;
}

export const HEADER_H = { xs: 60, md: 72 };

const isActive = (path: string, href: string) =>
  href === '/dashboard'
    ? path === href
    : path === href || path.startsWith(`${href}/`);

export const SiteHeader: React.FC<SiteHeaderProps> = ({
  user,
  isLoading,
  scrolled,
  friendRequestsCount,
  onFriendRequestsClick,
}) => {
  const { t } = useTranslation();
  const path = usePathname() ?? '/';
  const router = useRouter();
  const [q, setQ] = useState('');

  const links = [
    ...(user ? [{ href: '/dashboard', label: t('nav.home') }] : []),
    { href: '/books', label: t('nav.books') },
    ...(user
      ? [
          { href: '/users/community', label: t('nav.community') },
          { href: '/profile', label: t('nav.profile') },
        ]
      : []),
  ];

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const term = q.trim();
    router.push(term ? `/books?q=${encodeURIComponent(term)}` : '/books');
  };

  return (
    <Box
      component="header"
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 1000,
        height: HEADER_H,
        display: 'flex',
        alignItems: 'center',
        gap: { xs: 1.5, md: '16px 32px' },
        px: PAGE_X,
        background: scrolled ? 'rgba(10,10,10,.96)' : 'transparent',
        boxShadow: scrolled ? `0 1px 0 ${WW.raised}` : 'none',
        transition: 'background-color .3s, box-shadow .3s',
      }}
    >
      <Box
        component={Link}
        href={user ? '/dashboard' : '/'}
        sx={{
          display: 'flex',
          alignItems: 'center',
          flexShrink: 0,
        }}
      >
        <Image
          src="/gy-logo.png"
          alt="Wingwords"
          width={52}
          height={52}
          priority
        />
      </Box>

      <Box
        component="nav"
        aria-label={t('nav.main')}
        sx={{
          display: { xs: 'none', md: 'flex' },
          gap: '6px',
          flex: '1 1 auto',
        }}
      >
        {links.map((l) => {
          const on = isActive(path, l.href);
          return (
            <Box
              key={l.href}
              component={Link}
              href={l.href}
              aria-current={on ? 'page' : undefined}
              sx={{
                px: 2,
                py: 1.25,
                borderRadius: '14px',
                fontFamily: WW.serif,
                fontSize: 16,
                textDecoration: 'none',
                background: on ? WW.tint : 'transparent',
                color: on ? WW.lavender : WW.soft,
                ...pressSx,
                '&:hover': { color: WW.ink, transform: 'translateY(-2px)' },
              }}
            >
              {l.label}
            </Box>
          );
        })}
      </Box>
      <Box sx={{ flex: 1, display: { xs: 'block', md: 'none' } }} />

      <Box
        component="form"
        role="search"
        onSubmit={submit}
        sx={{
          display: { xs: 'none', lg: 'flex' },
          alignItems: 'center',
          gap: 1.25,
          minHeight: 44,
          px: 2,
          background: WW.field,
          borderRadius: '14px',
          flex: '0 1 300px',
          color: WW.mute,
          '&:focus-within': {
            outline: `2px solid ${WW.lilac}`,
            outlineOffset: '2px',
          },
        }}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
        <Box
          component="input"
          type="search"
          value={q}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setQ(e.target.value)
          }
          aria-label={t('header.search.label')}
          placeholder={t('header.search.placeholder')}
          sx={{
            flex: 1,
            minWidth: 0,
            border: 0,
            background: 'transparent',
            color: WW.ink,
            font: `15px ${WW.serif}`,
            outline: 'none',
          }}
        />
      </Box>

      {user && (
        <Box
          component="button"
          type="button"
          onClick={onFriendRequestsClick}
          aria-label={t('header.requests', { count: friendRequestsCount })}
          sx={{
            position: 'relative',
            width: 44,
            height: 44,
            borderRadius: '14px',
            border: 0,
            background: 'transparent',
            color: WW.soft,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            ...pressSx,
            '&:hover': { color: WW.ink, background: WW.raised },
          }}
        >
          <InboxIcon sx={{ fontSize: 22 }} />
          {friendRequestsCount > 0 && (
            <Box
              component="span"
              sx={{
                position: 'absolute',
                top: 6,
                right: 6,
                minWidth: 16,
                height: 16,
                px: '4px',
                borderRadius: '8px',
                background: WW.purple,
                color: '#fff',
                fontSize: 10,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              {friendRequestsCount}
            </Box>
          )}
        </Box>
      )}

      <Box sx={{ display: { xs: 'none', md: 'block' } }}>
        <LocaleSwitcher />
      </Box>

      {isLoading ? (
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            background: WW.raised,
          }}
        />
      ) : user ? (
        <Profile user={user} />
      ) : (
        <WwButton href="/auth/login" size="sm">
          {t('nav.login')}
        </WwButton>
      )}
    </Box>
  );
};
