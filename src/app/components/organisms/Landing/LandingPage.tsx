'use client';
import { Box } from '@mui/material';
import { Footer } from '../Footer';
import { BookLife } from './components/BookLife';
import { FeatureReel } from './components/FeatureReel';
import { LandingFinalCta } from './components/LandingFinalCta';
import { LandingHero } from './components/LandingHero';
import { bigColumn } from './components/sceneKit';
import { ScrollTutorial } from './components/ScrollTutorial';
import { ScrollWords } from './components/ScrollWords';

/** Public home for people without a session: what Wingwords is, told with the scroll. */
export const LandingPage = () => (
  // `clip`, never `hidden`: the scenes are sticky and need no scroll container above them.
  <Box
    sx={{
      position: 'relative',
      width: '100%',
      backgroundColor: '#0A0A0A',
      overflowX: 'clip',
      ...bigColumn,
    }}
  >
    <LandingHero />
    <ScrollWords />
    <BookLife />
    <FeatureReel />
    <ScrollTutorial />
    <LandingFinalCta />
    <Footer />
  </Box>
);
