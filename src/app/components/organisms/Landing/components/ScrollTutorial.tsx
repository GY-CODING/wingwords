'use client';
import { useBookCovers } from '@/hooks/books/useBookCovers';
import { useTranslation } from '@/hooks/useTranslation';
import { Box } from '@mui/material';
import {
  AnimatePresence,
  useMotionValueEvent,
  useTransform,
} from 'framer-motion';
import { useRef, useState } from 'react';
import { WW } from '../landingTokens';
import {
  display,
  font,
  MotionBox,
  pinSx,
  useSceneProgress,
  jumpTo,
  sidePad,
  bigZoom,
} from './sceneKit';
import { RateScreen, ResultScreen } from './TutorialLaterScreens';
import { SearchScreen, StatusScreen, TUTORIAL_IDS } from './TutorialScreens';

const STEPS = ['search', 'status', 'rate', 'result'] as const;
const SCREENS = [SearchScreen, StatusScreen, RateScreen, ResultScreen];
export const SHEET = '#130b20';

/** The tutorial plays itself as you scroll: nothing to click. It arrives as a sheet with
 *  rounded shoulders over the page, as on gycoding.com. */
export const ScrollTutorial = () => {
  const { t } = useTranslation();
  const ref = useRef<HTMLElement>(null);
  const covers = useBookCovers(TUTORIAL_IDS);
  const { p, reduce } = useSceneProgress(ref);
  const [step, setStep] = useState(reduce ? 3 : 0);
  useMotionValueEvent(p, 'change', (v) =>
    setStep(Math.min(3, Math.floor(v * 4)))
  );
  const line = useTransform(p, [0, 1], [0, 1]);
  const Screen = SCREENS[step];

  return (
    <Box
      component="section"
      ref={ref}
      aria-labelledby="tutorial-title"
      sx={{
        position: 'relative',
        zIndex: 2,
        height: reduce ? 'auto' : { xs: '420svh', md: '460svh' },
        background: SHEET,
        borderRadius: { xs: '28px 28px 0 0', md: '44px 44px 0 0' },
        boxShadow: '0 -30px 80px -40px rgba(147,51,234,0.5)',
      }}
    >
      <Box
        sx={{
          ...(reduce ? { py: 10 } : pinSx),
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            md: 'minmax(0, calc(400px * var(--ww-z, 1))) minmax(0, calc(780px * var(--ww-z, 1)))',
          },
          justifyContent: { md: 'center' },
          gridTemplateRows: { xs: 'auto auto minmax(0, 1fr)', md: '1fr' },
          alignItems: { md: 'center' },
          columnGap: { md: 5, lg: 8 },
          rowGap: 2,
          px: { xs: 2.5, md: sidePad.md },
          py: { xs: 2.5, md: 0 },
        }}
      >
        <Box sx={bigZoom}>
          <Box
            component="h2"
            id="tutorial-title"
            sx={{
              m: 0,
              ...display,
              color: WW.text,
              fontSize: { xs: 30, md: 'clamp(40px, 4vw, 62px)' },
              lineHeight: 1.06,
              pb: '0.1em',
            }}
          >
            {t('landing.v2.tutorial.title')}
          </Box>
          <Box
            component="p"
            sx={{
              m: 0,
              mt: { xs: 0.75, md: 2 },
              fontFamily: font,
              fontSize: { xs: 15, md: 19 },
              color: WW.textSoft,
            }}
          >
            {t('landing.v2.tutorial.lead')}
          </Box>
          <Box
            component="ol"
            sx={{
              position: 'relative',
              listStyle: 'none',
              m: 0,
              mt: { xs: 2, md: 5 },
              p: 0,
              pl: { md: 3 },
              display: 'flex',
              flexDirection: { xs: 'row', md: 'column' },
              gap: { xs: 1, md: 2.5 },
              flexWrap: { xs: 'wrap', md: 'nowrap' },
            }}
          >
            <Box
              aria-hidden
              sx={{
                display: { xs: 'none', md: 'block' },
                position: 'absolute',
                left: 0,
                top: 6,
                bottom: 6,
                width: 2,
                borderRadius: 1,
                background: 'rgba(255,255,255,0.1)',
                overflow: 'hidden',
              }}
            >
              <MotionBox
                style={{ scaleY: line }}
                sx={{
                  height: '100%',
                  transformOrigin: 'top',
                  background: `linear-gradient(180deg, ${WW.purpleLight}, ${WW.lilac})`,
                }}
              />
            </Box>
            {STEPS.map((s, i) => {
              const on = i === step;
              return (
                <Box
                  component="li"
                  key={s}
                  aria-current={on ? 'step' : undefined}
                  onClick={() => jumpTo(ref.current, i / 4 + 0.1)}
                  sx={{
                    cursor: 'pointer',
                    flex: 'none',
                    fontFamily: font,
                    fontWeight: 700,
                    fontSize: { xs: 13, md: 20 },
                    color: on
                      ? WW.text
                      : i < step
                        ? WW.textSoft
                        : 'rgba(255,255,255,0.3)',
                    px: { xs: 1.5, md: 0 },
                    py: { xs: 0.75, md: 0 },
                    borderRadius: { xs: '999px', md: 0 },
                    background: {
                      xs: on
                        ? 'rgba(147,51,234,0.25)'
                        : 'rgba(255,255,255,0.05)',
                      md: 'none',
                    },
                    transform: { md: on ? 'translateX(6px)' : 'none' },
                    transition:
                      'color 0.35s, transform 0.4s cubic-bezier(0.16,1,0.3,1), background-color 0.35s',
                  }}
                >
                  {t(`landing.v2.tutorial.steps.${s}`)}
                </Box>
              );
            })}
          </Box>
        </Box>

        <Box
          sx={{
            minHeight: 0,
            alignSelf: { xs: 'stretch', md: 'center' },
            borderRadius: '24px',
            overflow: 'hidden',
            background: 'rgba(10,10,10,0.7)',
            border: '1px solid rgba(255,255,255,0.08)',
            boxShadow: '0 60px 120px -60px rgba(147,51,234,0.7)',
            ...bigZoom,
          }}
        >
          <Box
            sx={{
              height: 42,
              px: 2,
              display: 'flex',
              alignItems: 'center',
              gap: 0.9,
              borderBottom: `1px solid ${WW.border}`,
            }}
          >
            {['#f87171', '#fbbf24', '#6ee7b7'].map((c) => (
              <Box
                key={c}
                sx={{
                  width: 10,
                  height: 10,
                  borderRadius: '50%',
                  background: c,
                  opacity: 0.55,
                }}
              />
            ))}
            <Box
              sx={{
                ml: 1.5,
                fontFamily: font,
                fontSize: 13,
                color: WW.textMuted,
              }}
            >
              wingwords.gycoding.com
            </Box>
          </Box>
          <Box
            sx={{
              position: 'relative',
              p: { xs: 2.5, md: 4 },
              minHeight: { md: 440 },
            }}
          >
            <AnimatePresence mode="wait" initial={false}>
              <MotionBox
                key={step}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                <Screen p={p} covers={covers} />
              </MotionBox>
            </AnimatePresence>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
