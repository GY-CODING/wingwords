'use client';
import { useTranslation } from '@/hooks/useTranslation';
import AutoStoriesRoundedIcon from '@mui/icons-material/AutoStoriesRounded';
import BarChartRoundedIcon from '@mui/icons-material/BarChartRounded';
import BookmarkRoundedIcon from '@mui/icons-material/BookmarkRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import EmojiEventsRoundedIcon from '@mui/icons-material/EmojiEventsRounded';
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded';
import HistoryRoundedIcon from '@mui/icons-material/HistoryRounded';
import LocalLibraryRoundedIcon from '@mui/icons-material/LocalLibraryRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
import ViewListRoundedIcon from '@mui/icons-material/ViewListRounded';
import { Box } from '@mui/material';
import { type MotionValue, useTransform } from 'framer-motion';
import { WW } from '../landingTokens';
import { PhoneGrid, PhoneTabBar, tiny } from './PhoneLibraryParts';
import { MotionBox } from './sceneKit';

/** The iOS app's Library tab, drawn at phone size: profile card, section pills, search,
 *  view switcher, the cover grid with status chips and the glass tab bar. */
export const PhoneLibrary = ({
  enter,
  covers,
}: {
  enter: MotionValue<number>;
  covers: Record<string, string>;
}) => {
  const { t } = useTranslation();
  const rotate = useTransform(enter, [0, 1], [8, -3]);
  const y = useTransform(enter, [0, 1], [80, 0]);
  const scroll = useTransform(enter, [0.4, 1], [0, -24]);

  return (
    <MotionBox
      style={{ rotate, y }}
      sx={{
        position: 'relative',
        width: { xs: 250, md: 300 },
        aspectRatio: '1179 / 2556',
        borderRadius: { xs: '44px', md: '52px' },
        p: '10px',
        background: 'linear-gradient(160deg, #2a2a2e, #0c0c0d)',
        boxShadow:
          '0 60px 100px -50px rgba(147,51,234,0.85), inset 0 0 0 1.5px rgba(255,255,255,0.16)',
      }}
    >
      <Box
        sx={{
          position: 'relative',
          height: '100%',
          borderRadius: { xs: '36px', md: '43px' },
          overflow: 'hidden',
          background: 'linear-gradient(180deg, #120a1c, #0A0A0A 40%)',
        }}
      >
        {/* status bar + island */}
        <Box
          sx={{
            position: 'absolute',
            zIndex: 4,
            top: 9,
            left: '50%',
            transform: 'translateX(-50%)',
            width: '32%',
            height: 22,
            borderRadius: 11,
            background: '#000',
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            zIndex: 2,
            top: 0,
            left: 0,
            right: 0,
            height: 44,
            background:
              'linear-gradient(180deg, #120a1c 70%, rgba(18,10,28,0))',
            display: 'flex',
            justifyContent: 'space-between',
            px: 3,
            pt: 1.4,
            ...tiny(11, '#fff'),
            fontWeight: 700,
          }}
        >
          <span>9:41</span>
          <span>●●● ▮</span>
        </Box>

        <MotionBox style={{ y: scroll }} sx={{ px: 1.5, pt: 6 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              p: 1.25,
              borderRadius: '16px',
              background: 'rgba(255,255,255,0.04)',
              border: `1px solid ${WW.border}`,
            }}
          >
            <Box
              component="img"
              src="/gy-logo.png"
              alt=""
              sx={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                p: 0.5,
                background: 'rgba(147,51,234,0.2)',
              }}
            />
            <Box sx={{ minWidth: 0 }}>
              <Box sx={{ ...tiny(14, '#fff'), fontWeight: 700 }}>
                {t('landing.v2.phone.you')}
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  gap: 0.75,
                  alignItems: 'center',
                  ...tiny(10),
                }}
              >
                <CheckCircleRoundedIcon
                  sx={{ fontSize: 11, color: '#4ade80' }}
                />
                42
                <AutoStoriesRoundedIcon
                  sx={{ fontSize: 11, color: WW.reading }}
                />
                2
                <BookmarkRoundedIcon sx={{ fontSize: 11, color: WW.want }} />
                12
              </Box>
            </Box>
          </Box>

          <Box
            sx={{ display: 'flex', gap: 0.75, mt: 1.25, overflow: 'hidden' }}
          >
            <Box
              sx={{
                flex: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                px: 1,
                py: 0.6,
                borderRadius: '10px',
                background: `linear-gradient(135deg, ${WW.purpleLight}, ${WW.purple})`,
                ...tiny(10, '#fff'),
                fontWeight: 700,
              }}
            >
              <LocalLibraryRoundedIcon sx={{ fontSize: 12 }} />
              {t('nav.library')}
              <Box
                component="span"
                sx={{
                  px: 0.5,
                  borderRadius: '6px',
                  background: 'rgba(255,255,255,0.25)',
                }}
              >
                56
              </Box>
            </Box>
            <Box
              sx={{
                flex: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                px: 1,
                py: 0.6,
                borderRadius: '10px',
                border: '1px solid rgba(245,158,11,0.35)',
                ...tiny(10, WW.fame),
              }}
            >
              <EmojiEventsRoundedIcon sx={{ fontSize: 12 }} />
              {t('landing.v2.status.fame')}
            </Box>
            <Box
              sx={{
                flex: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                px: 1,
                py: 0.6,
                borderRadius: '10px',
                border: '1px solid rgba(96,165,250,0.35)',
                ...tiny(10, '#60a5fa'),
              }}
            >
              <BarChartRoundedIcon sx={{ fontSize: 12 }} />
              {t('landing.v2.reel.stats.name')}
            </Box>
          </Box>

          <Box
            sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 1.25 }}
          >
            <Box
              sx={{
                flex: 1,
                display: 'flex',
                alignItems: 'center',
                gap: 0.75,
                px: 1,
                height: 28,
                borderRadius: '10px',
                background: 'rgba(255,255,255,0.05)',
                ...tiny(10, WW.textMuted),
              }}
            >
              <SearchRoundedIcon sx={{ fontSize: 13 }} />
              {t('landing.v2.phone.search')}
            </Box>
            <TuneRoundedIcon sx={{ fontSize: 16, color: WW.textSoft }} />
          </Box>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              mt: 1.25,
              ...tiny(10, WW.textMuted),
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
                px: 0.9,
                py: 0.4,
                borderRadius: '8px',
                background: WW.purple,
                ...tiny(10, '#fff'),
                fontWeight: 700,
              }}
            >
              <GridViewRoundedIcon sx={{ fontSize: 12 }} />
              {t('landing.v2.phone.grid')}
            </Box>
            <ViewListRoundedIcon sx={{ fontSize: 14 }} />
            <HistoryRoundedIcon sx={{ fontSize: 14 }} />
            <CalendarMonthRoundedIcon sx={{ fontSize: 14 }} />
            <Box sx={{ ml: 'auto' }}>{t('landing.v2.phone.books')}</Box>
          </Box>

          <PhoneGrid covers={covers} />
        </MotionBox>

        <PhoneTabBar />
      </Box>
    </MotionBox>
  );
};
