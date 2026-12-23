import type { MotionValue } from 'framer-motion';
import { WW } from '../landingTokens';

export type Covers = Record<string, string>;
export interface VisualProps {
  /** 0 while the scene comes in, 1 once it is centred. */
  enter: MotionValue<number>;
  covers: Covers;
}
export const REEL_IDS = [
  '428290',
  '427578',
  '714600',
  '369692',
  '386446',
  '77104',
  '139773',
  '748391',
  '379647',
  '379737',
  '312460',
];
export const panel = {
  borderRadius: '24px',
  background: 'rgba(255,255,255,0.035)',
  border: `1px solid ${WW.border}`,
} as const;
