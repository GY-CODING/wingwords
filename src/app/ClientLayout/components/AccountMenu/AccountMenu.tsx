'use client';

import { WwAvatar } from '@/app/components/ww/WwAvatar';
import { pressSx, WW } from '@/app/components/ww/tokens';
import { User } from '@/domain/user.model';
import { useTranslation } from '@/lib/i18n/I18nProvider';
import { Box, ClickAwayListener } from '@mui/material';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import React, { useEffect, useRef, useState } from 'react';

const itemSx = {
  display: 'flex',
  alignItems: 'center',
  minHeight: 46,
  px: 2,
  borderRadius: '14px',
  fontFamily: WW.serif,
  fontSize: 17,
  color: WW.soft,
  textDecoration: 'none',
  transition: 'background-color .2s, color .2s',
  '&:hover': { background: WW.tint, color: WW.ink },
  '&:focus-visible': { outline: `2px solid ${WW.lilac}` },
} as const;

/** You, at the end of the header: your profile, your friends and the way out. */
export const AccountMenu: React.FC<{ user: User }> = ({ user }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);

  const links = [
    { href: '/profile', label: t('nav.profile') },
    { href: '/profile?tab=1', label: t('nav.lists') },
    { href: '/users/community?tab=1', label: t('nav.friends') },
  ];

  return (
    <ClickAwayListener onClickAway={() => setOpen(false)}>
      <Box
        onKeyDown={(e: React.KeyboardEvent) => {
          if (e.key !== 'Escape' || !open) return;
          setOpen(false);
          trigger.current?.focus();
        }}
        sx={{ position: 'relative', flexShrink: 0 }}
      >
        <Box
          component="button"
          type="button"
          ref={trigger}
          aria-expanded={open}
          aria-controls="account-menu"
          aria-label={`${t('nav.account')}: ${user.username}`}
          onClick={() => setOpen(!open)}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.25,
            height: 48,
            pl: '5px',
            pr: { xs: '5px', md: '14px' },
            border: 0,
            borderRadius: '24px',
            background: open ? 'rgba(147,51,234,.3)' : 'rgba(147,51,234,.14)',
            boxShadow: `inset 0 0 0 1px rgba(168,85,247,${open ? 0.7 : 0.38}), 0 0 ${open ? 26 : 18}px rgba(147,51,234,${open ? 0.45 : 0.25})`,
            color: WW.ink,
            fontFamily: WW.serif,
            fontSize: 16,
            cursor: 'pointer',
            ...pressSx,
            transition: `${pressSx.transition}, box-shadow .2s`,
            '&:hover': {
              boxShadow:
                'inset 0 0 0 1px rgba(192,132,252,.7), 0 0 26px rgba(147,51,234,.45)',
            },
          }}
        >
          <WwAvatar name={user.username} src={user.picture} size={38} />
          <Box
            component="span"
            sx={{
              display: { xs: 'none', md: 'block' },
              maxWidth: 140,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {user.username}
          </Box>
        </Box>
        <Box
          id="account-menu"
          sx={{
            position: 'absolute',
            top: 'calc(100% + 10px)',
            right: 0,
            minWidth: 220,
            p: 1,
            boxSizing: 'border-box',
            borderRadius: '22px',
            backgroundColor: WW.surface,
            backgroundImage:
              'linear-gradient(160deg, rgba(147,51,234,.2), transparent 70%)',
            boxShadow:
              'inset 0 0 0 1px rgba(168,85,247,.28), 0 0 40px rgba(147,51,234,.25), 0 20px 48px rgba(0,0,0,.6)',
            transformOrigin: 'top right',
            opacity: open ? 1 : 0,
            transform: open ? 'none' : 'scale(.96) translateY(-6px)',
            visibility: open ? 'visible' : 'hidden',
            transition: `opacity .16s, transform .2s ${WW.ease}, visibility .16s`,
            '@media (prefers-reduced-motion: reduce)': {
              transition: 'none',
              transform: 'none',
            },
          }}
        >
          {links.map((l) => (
            <Box
              key={l.href}
              component={Link}
              href={l.href}
              onClick={() => setOpen(false)}
              sx={itemSx}
            >
              {l.label}
            </Box>
          ))}
          {/* Not a Link: prefetching the way out would close the session. */}
          <Box
            component="a"
            href="/auth/logout"
            sx={{
              ...itemSx,
              color: WW.danger,
              '&:hover': { background: WW.dangerTint, color: WW.danger },
            }}
          >
            {t('nav.logout')}
          </Box>
        </Box>
      </Box>
    </ClickAwayListener>
  );
};
