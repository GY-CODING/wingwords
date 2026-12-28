'use client';

import { useTranslation } from '@/lib/i18n/I18nProvider';
import { lora } from '@/utils/fonts/fonts';
import GitHubIcon from '@mui/icons-material/GitHub';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import { Box, IconButton, Link } from '@mui/material';
import NextLink from 'next/link';

const font = lora.style.fontFamily;

const LINKS = [
  { href: '/books', key: 'landing.v2.footer.explore' },
  { href: '/changelog', key: 'landing.v2.footer.changelog' },
  { href: 'https://gycoding.com', key: 'landing.footer.about', external: true },
] as const;

const SOCIAL = [
  { href: 'https://github.com/GY-CODING', label: 'GitHub', icon: GitHubIcon },
  {
    href: 'https://www.linkedin.com/company/107304180/',
    label: 'LinkedIn',
    icon: LinkedInIcon,
  },
] as const;

/** One band: brand on the left, the links that exist and the socials on the right, and
 *  the copyright under a hairline. Same column as the landing scenes. */
export const Footer = () => {
  const { t } = useTranslation();
  return (
    <Box
      component="footer"
      sx={{
        mt: 'auto',
        backgroundColor: '#0A0A0A',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        px: { xs: 3, md: 'max(64px, calc((100vw - 1240px) / 2))' },
        pt: { xs: 4, md: 5 },
        pb: { xs: 3, md: 3.5 },
        fontFamily: font,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          alignItems: { xs: 'flex-start', md: 'center' },
          gap: { xs: 3, md: 4 },
        }}
      >
        <Box
          sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mr: 'auto' }}
        >
          <Box
            component="img"
            src="/gy-logo.png"
            alt=""
            sx={{ width: 36, height: 36 }}
          />
          <Box>
            <Box
              sx={{
                fontSize: 20,
                fontWeight: 700,
                lineHeight: 1.3,
                background: 'linear-gradient(135deg, #ffffff, #c084fc)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              WingWords
            </Box>
            <Box sx={{ fontSize: 13, color: 'rgba(255,255,255,0.5)' }}>
              {t('landing.v2.footer.tagline')}
            </Box>
          </Box>
        </Box>

        <Box
          component="nav"
          sx={{ display: 'flex', flexWrap: 'wrap', gap: { xs: 2.5, md: 3.5 } }}
        >
          {LINKS.map((l) => (
            <Link
              key={l.href}
              component={'external' in l ? 'a' : NextLink}
              href={l.href}
              {...('external' in l
                ? { target: '_blank', rel: 'noopener noreferrer' }
                : {})}
              sx={{
                fontFamily: font,
                fontSize: 14,
                color: 'rgba(255,255,255,0.62)',
                textDecoration: 'none',
                transition: 'color 0.2s',
                '&:hover': { color: '#c084fc' },
              }}
            >
              {t(l.key)}
            </Link>
          ))}
        </Box>

        <Box sx={{ display: 'flex', gap: 1 }}>
          {SOCIAL.map(({ href, label, icon: Icon }) => (
            <IconButton
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              size="small"
              sx={{
                color: 'rgba(255,255,255,0.6)',
                border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: '12px',
                transition: 'color 0.2s, background-color 0.2s',
                '&:hover': {
                  color: '#c084fc',
                  backgroundColor: 'rgba(147,51,234,0.12)',
                },
              }}
            >
              <Icon fontSize="small" />
            </IconButton>
          ))}
        </Box>
      </Box>

      <Box
        sx={{
          mt: { xs: 3, md: 3.5 },
          pt: 2.5,
          borderTop: '1px solid rgba(255,255,255,0.06)',
          fontSize: 12,
          letterSpacing: '0.5px',
          color: 'rgba(255,255,255,0.35)',
        }}
      >
        © {new Date().getFullYear()} GYCODING
      </Box>
    </Box>
  );
};
