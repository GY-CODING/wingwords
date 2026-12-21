'use client';
/* eslint-disable @next/next/no-img-element */
import { DEFAULT_COVER_IMAGE } from '@/utils/constants/constants';
import { lora } from '@/utils/fonts/fonts';
import { motion, useTransform, type MotionValue } from 'framer-motion';
import React from 'react';
import { FALLBACK_COLOR, wrap, type ShowcaseItem } from './showcaseMath';

interface ShowcaseBookProps {
  book: ShowcaseItem;
  index: number;
  total: number;
  pos: MotionValue<number>;
  spin: MotionValue<number>;
  coverW: number;
  still: boolean;
  isCenter: boolean;
}

/** One solid book: cover, spine with the title, page edges. Moved by `pos` without re-rendering. */
export const ShowcaseBook: React.FC<ShowcaseBookProps> = ({
  book,
  index,
  total,
  pos,
  spin,
  coverW,
  still,
  isCenter,
}) => {
  const coverH = coverW * 1.5;
  const depth = Math.max(8, coverW * 0.17);
  const gap = coverW * 0.95;
  const color = book.cover?.color || FALLBACK_COLOR;
  const cover = book.cover?.url || DEFAULT_COVER_IMAGE;

  const d = useTransform(pos, (p) => wrap(index - p, total));
  const transform = useTransform([d, spin], ([dv, sv]: number[]) => {
    const ad = Math.abs(dv);
    const s = Math.sign(dv);
    const near = Math.min(ad, 1);
    const far = Math.max(ad - 1, 0);
    const x = s * (near * gap + far * gap * 0.55);
    const z = -(near * coverW * 0.85 + far * coverW * 0.35);
    const ry = -s * (near * 44 + far * 10) + (ad < 0.5 ? sv : 0);
    const lift = (1 - near) * -10;
    return `translate3d(${x}px, ${lift}px, ${z}px) rotateY(${ry}deg)`;
  });
  const opacity = useTransform(d, (v) =>
    Math.max(0, 1 - Math.max(0, Math.abs(v) - 1.6) * 1.1)
  );
  const zIndex = useTransform(d, (v) => Math.round(100 - Math.abs(v) * 10));
  const dim = useTransform(d, (v) => Math.min(0.55, Math.abs(v) * 0.3));
  const sheen = useTransform(d, (v) => `${50 + v * 70}% 0, 0 0`);
  const shadow = useTransform(d, (v) => 1 - Math.min(Math.abs(v), 1) * 0.5);

  const face: React.CSSProperties = {
    position: 'absolute',
    backfaceVisibility: 'hidden',
    WebkitBackfaceVisibility: 'hidden',
  };

  return (
    <motion.div
      aria-hidden
      style={{
        position: 'absolute',
        left: '50%',
        top: `calc(50% - 10px - ${coverH / 2}px)`,
        width: coverW,
        height: coverH,
        marginLeft: -coverW / 2,
        transformStyle: 'preserve-3d',
        transform,
        opacity,
        zIndex,
        pointerEvents: 'none',
      }}
    >
      <motion.div
        style={{
          position: 'absolute',
          inset: 0,
          transformStyle: 'preserve-3d',
        }}
        animate={isCenter && !still ? { y: [0, -6, 0] } : { y: 0 }}
        transition={
          isCenter && !still
            ? { duration: 4.5, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.3 }
        }
      >
        {/* Cover */}
        <div
          style={{
            ...face,
            inset: 0,
            borderRadius: '3px 6px 6px 3px',
            overflow: 'hidden',
            backgroundColor: color,
            transform: `translateZ(${depth / 2}px)`,
            boxShadow: isCenter
              ? '0 0 0 1px rgba(251,191,36,0.45), 0 18px 50px rgba(0,0,0,0.6), 0 0 60px rgba(245,158,11,0.16)'
              : '0 10px 30px rgba(0,0,0,0.55)',
          }}
        >
          <img
            src={cover}
            alt=""
            draggable={false}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          />
          <motion.div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage:
                'linear-gradient(105deg, transparent 38%, rgba(255,255,255,0.2) 48%, rgba(255,255,255,0.05) 54%, transparent 64%), linear-gradient(90deg, rgba(0,0,0,0.3), rgba(255,255,255,0.06) 6%, transparent 10%)',
              backgroundSize: '260% 100%, 100% 100%',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: sheen,
            }}
          />
          <motion.div
            style={{
              position: 'absolute',
              inset: 0,
              background: '#07050c',
              opacity: dim,
            }}
          />
        </div>
        {/* Back */}
        <div
          style={{
            ...face,
            inset: 0,
            borderRadius: '6px 3px 3px 6px',
            backgroundColor: color,
            transform: `rotateY(180deg) translateZ(${depth / 2}px)`,
          }}
        />
        {/* Spine */}
        <div
          style={{
            ...face,
            top: 0,
            bottom: 0,
            left: -depth / 2,
            width: depth,
            transform: 'rotateY(-90deg)',
            background: `linear-gradient(90deg, rgba(0,0,0,0.35), rgba(255,255,255,0.14) 45%, rgba(0,0,0,0.3)), ${color}`,
            color: 'rgba(255,255,255,0.9)',
            writingMode: 'vertical-rl',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: lora.style.fontFamily,
            fontWeight: 700,
            fontSize: Math.min(
              depth * 0.45,
              (coverH * 0.85) / Math.max(book.title.length * 0.55, 1)
            ),
            whiteSpace: 'nowrap',
            overflow: 'hidden',
          }}
        >
          {book.title}
        </div>
        {/* Page edges */}
        <div
          style={{
            ...face,
            top: 3,
            bottom: 3,
            left: coverW - depth / 2 - 3,
            width: depth,
            transform: 'rotateY(90deg)',
            background:
              'repeating-linear-gradient(90deg, #f6eedd 0 1px, #d8c9ac 1px 2px)',
          }}
        />
        <div
          style={{
            ...face,
            left: 2,
            right: 4,
            top: -depth / 2 + 3,
            height: depth,
            transform: 'rotateX(90deg)',
            background:
              'repeating-linear-gradient(0deg, #f6eedd 0 1px, #d8c9ac 1px 2px)',
          }}
        />
      </motion.div>
      {/* Shadow on the floor */}
      <motion.div
        style={{
          position: 'absolute',
          left: '8%',
          right: '8%',
          top: coverH + 10,
          height: 18,
          borderRadius: '50%',
          background:
            'radial-gradient(closest-side, rgba(0,0,0,0.75), transparent)',
          opacity: shadow,
        }}
      />
    </motion.div>
  );
};
