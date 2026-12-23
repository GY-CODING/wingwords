'use client';
import { useTranslation } from '@/hooks/useTranslation';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import LocalLibraryRoundedIcon from '@mui/icons-material/LocalLibraryRounded';
import PeopleRoundedIcon from '@mui/icons-material/PeopleRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import { Box } from '@mui/material';
import { landingBook } from '../landingBooks';
import { WW } from '../landingTokens';
import { LandingCover } from './LandingCover';
import { font } from './sceneKit';

const GRID = [
  { id: '386446', status: 'reading', progress: 0.38 },
  { id: '427578', status: 'read', rating: 5 },
  { id: '369692', status: 'read', rating: 4 },
  { id: '714600', status: 'reading', progress: 0.72 },
] as const;
const CHIP = { reading: WW.reading, read: '#4ade80' } as const;
export const tiny = (size: number, color: string = WW.textSoft) =>
  ({ fontFamily: font, fontSize: size, color }) as const;

/** Two columns of covers with their status chip, stars or progress, as in the app. */
export const PhoneGrid = ({ covers }: { covers: Record<string, string> }) => {
  const { t } = useTranslation();
  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: 1.25,
        mt: 1.25,
      }}
    >
      {GRID.map((g) => {
        const book = landingBook(g.id);
        return (
          <Box key={g.id}>
            <Box sx={{ position: 'relative' }}>
              <LandingCover
                book={book}
                url={covers[g.id]}
                width="100%"
                glow={false}
              />
              <Box
                sx={{
                  position: 'absolute',
                  top: 6,
                  right: 6,
                  px: 0.75,
                  py: 0.2,
                  borderRadius: '6px',
                  background: CHIP[g.status],
                  ...tiny(9, g.status === 'read' ? '#052e16' : '#fff'),
                  fontWeight: 700,
                }}
              >
                {t(`landing.v2.status.${g.status}`)}
              </Box>
            </Box>
            <Box
              sx={{
                mt: 0.6,
                ...tiny(11, '#fff'),
                fontWeight: 700,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {book.title}
            </Box>
            <Box
              sx={{
                ...tiny(9, WW.textMuted),
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {book.author}
            </Box>
            {g.status === 'read' ? (
              <Box sx={{ display: 'flex', mt: 0.25 }}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <StarRoundedIcon
                    key={i}
                    sx={{
                      fontSize: 12,
                      color:
                        i < g.rating
                          ? WW.purpleLight
                          : 'rgba(255,255,255,0.14)',
                    }}
                  />
                ))}
              </Box>
            ) : (
              <Box
                sx={{
                  mt: 0.5,
                  height: 3,
                  borderRadius: 2,
                  background: 'rgba(255,255,255,0.1)',
                  overflow: 'hidden',
                }}
              >
                <Box
                  sx={{
                    width: `${g.progress * 100}%`,
                    height: '100%',
                    background: WW.purpleLight,
                  }}
                />
              </Box>
            )}
          </Box>
        );
      })}
    </Box>
  );
};

/** The app's floating tab bar, Profile selected. */
export const PhoneTabBar = () => {
  const { t } = useTranslation();
  return (
    <Box
      sx={{
        position: 'absolute',
        zIndex: 2,
        left: 10,
        right: 10,
        bottom: 12,
        height: 50,
        borderRadius: '25px',
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        alignItems: 'center',
        background: 'rgba(32,32,36,0.94)',
        border: '1px solid rgba(255,255,255,0.1)',
      }}
    >
      {[
        { icon: HomeRoundedIcon, label: t('nav.home') },
        { icon: LocalLibraryRoundedIcon, label: t('nav.library') },
        { icon: PeopleRoundedIcon, label: t('nav.community') },
        { icon: PersonRoundedIcon, label: t('nav.profile'), on: true },
      ].map(({ icon: Icon, label, on }) => (
        <Box
          key={label}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            ...tiny(8, on ? WW.lilac : WW.textSoft),
            fontWeight: 700,
          }}
        >
          <Icon sx={{ fontSize: 17 }} />
          {label}
        </Box>
      ))}
    </Box>
  );
};
