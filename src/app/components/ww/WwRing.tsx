import React from 'react';
import { WW } from './tokens';

const RADIUS = 50;
const LENGTH = 2 * Math.PI * RADIUS;

interface WwRingProps {
  /** How much is done, 0 to 1. */
  ratio: number;
  /** What is written inside. */
  text: string;
  label: string;
  size?: number;
  color?: string;
}

/** Progress as a circle with its figure inside. */
export const WwRing: React.FC<WwRingProps> = ({
  ratio,
  text,
  label,
  size = 116,
  color = WW.violet,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 120 120"
    role="img"
    aria-label={label}
    style={{ flexShrink: 0 }}
  >
    <circle
      cx="60"
      cy="60"
      r={RADIUS}
      fill="none"
      stroke={WW.line}
      strokeWidth="11"
    />
    {ratio > 0 && (
      <circle
        cx="60"
        cy="60"
        r={RADIUS}
        fill="none"
        stroke={color}
        strokeWidth="11"
        strokeLinecap="round"
        strokeDasharray={`${Math.min(ratio, 1) * LENGTH} ${LENGTH}`}
        transform="rotate(-90 60 60)"
        style={{ transition: `stroke-dasharray .8s ${WW.ease}` }}
      />
    )}
    <text
      x="60"
      y="71"
      textAnchor="middle"
      fontFamily={WW.serif}
      fontSize="32"
      fontWeight="600"
      fill={WW.ink}
    >
      {text}
    </text>
  </svg>
);
