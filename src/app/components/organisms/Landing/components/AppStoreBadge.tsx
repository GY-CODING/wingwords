'use client';
import { useTranslation } from '@/hooks/useTranslation';
import {
  WINGWORDS_APP_STORE_URL,
  WINGWORDS_GOOGLE_PLAY_URL,
} from '@/utils/shareLinks';
import AppleIcon from '@mui/icons-material/Apple';
import ShopRoundedIcon from '@mui/icons-material/ShopRounded';
import { Box } from '@mui/material';
import type { ElementType } from 'react';
import { font } from './sceneKit';

const Badge = ({
  url,
  icon: Icon,
  caption,
  store,
}: {
  url: string | null;
  icon: ElementType;
  caption: string;
  store: string;
}) => (
  <Box
    component={url ? 'a' : 'div'}
    href={url ?? undefined}
    target={url ? '_blank' : undefined}
    rel={url ? 'noopener noreferrer' : undefined}
    aria-disabled={url ? undefined : true}
    sx={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 1.25,
      height: 54,
      pl: 1.75,
      pr: 2.5,
      borderRadius: '14px',
      background: '#000',
      border: '1px solid rgba(255,255,255,0.22)',
      color: '#fff',
      textDecoration: 'none',
      opacity: url ? 1 : 0.6,
      transition: 'border-color 0.2s, transform 0.15s',
      '&:hover': url ? { borderColor: 'rgba(255,255,255,0.45)' } : {},
      '&:active': url ? { transform: 'scale(0.97)' } : {},
      '&:focus-visible': { outline: '2px solid #c084fc', outlineOffset: 3 },
    }}
  >
    <Icon sx={{ fontSize: 28 }} />
    <Box sx={{ fontFamily: font, lineHeight: 1.1 }}>
      <Box sx={{ fontSize: 11, opacity: 0.8 }}>{caption}</Box>
      <Box sx={{ fontSize: 19, fontWeight: 700 }}>{store}</Box>
    </Box>
  </Box>
);

/** Store buttons. A store without a URL yet says "coming soon" and links nowhere. */
export const AppStoreBadge = () => {
  const { t } = useTranslation();
  return (
    <Box sx={{ mt: 3.5, display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
      <Badge
        url={WINGWORDS_APP_STORE_URL}
        icon={AppleIcon}
        caption={t(
          WINGWORDS_APP_STORE_URL
            ? 'landing.v2.reel.devices.download'
            : 'landing.v2.reel.devices.soon'
        )}
        store="App Store"
      />
      <Badge
        url={WINGWORDS_GOOGLE_PLAY_URL}
        icon={ShopRoundedIcon}
        caption={t('landing.v2.reel.devices.googleSoon')}
        store="Google Play"
      />
    </Box>
  );
};
