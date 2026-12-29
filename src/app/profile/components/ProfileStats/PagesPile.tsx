'use client';

import { displaySx, WW } from '@/app/components/ww/tokens';
import type { UserProfileBook } from '@/domain/user.model';
import type { Stats } from '@/domain/stats.model';
import { useTranslation } from '@/hooks/useTranslation';
import { hashUnit } from '@/utils/three/shelfLayout';
import { Box } from '@mui/material';
import { motion, useReducedMotion } from 'framer-motion';
import Link from 'next/link';
import React, { useMemo } from 'react';
import { pileMetres, readingPile } from '../../utils/readingStats';
import { StatPanel, statTextSx } from './StatPanel';

const SHOWN = 15;

/** Every page read, as the pile the books would make on the floor. */
export const PagesPile: React.FC<{
  books: UserProfileBook[];
  stats: Stats;
}> = ({ books, stats }) => {
  const { t, locale } = useTranslation();
  const still = useReducedMotion();
  const pile = useMemo(() => readingPile(books), [books]);
  const goal = stats.totalPages + stats.wantToReadPages;
  const percent = goal ? Math.round((stats.totalPages / goal) * 100) : 0;
  const n = (value: number) => value.toLocaleString(locale);

  return (
    <StatPanel title={t('stats.pages.read')}>
      {pile.length === 0 ? (
        <Box component="p" sx={{ ...statTextSx, mt: 2 }}>
          {t('stats.pages.noData')}
        </Box>
      ) : (
        <>
          <Box
            component="p"
            sx={{
              ...displaySx,
              mt: 1.5,
              fontSize: { xs: 52, md: 76 },
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {n(stats.totalPages)}
          </Box>
          <Box component="p" sx={{ ...statTextSx, mt: 1.5, fontSize: 18 }}>
            {t('stats.pages.pile', {
              metres: pileMetres(stats.totalPages, pile.length).toLocaleString(
                locale,
                { maximumFractionDigits: 1 }
              ),
            })}
          </Box>
          <Box
            component="ul"
            sx={{ listStyle: 'none', m: 0, p: 0, mt: 'auto', pt: 4 }}
          >
            {pile.slice(0, SHOWN).map((book, i) => {
              const width = 74 + hashUnit(book.id, 3) * 22;
              const shift = hashUnit(book.id, 5) * (100 - width);
              return (
                <motion.li
                  key={book.id}
                  initial={still ? false : { opacity: 0, y: -26 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-60px' }}
                  transition={{
                    delay: Math.min(SHOWN, pile.length) * 0.03 - i * 0.03,
                    duration: 0.45,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  style={{ width: `${width}%`, marginLeft: `${shift}%` }}
                >
                  <Box
                    component={Link}
                    href={`/books/${book.id}`}
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      height: Math.min(18 + book.pageCount / 38, 46),
                      px: 1.75,
                      mb: '2px',
                      borderRadius: '3px 5px 5px 3px',
                      overflow: 'hidden',
                      backgroundColor: book.color,
                      backgroundImage: `linear-gradient(180deg, rgba(255,255,255,.18), rgba(0,0,0,.08) 30%, rgba(0,0,0,.6)), linear-gradient(rgba(0,0,0,.36), rgba(0,0,0,.36))${book.imageUrl ? `, url("${book.imageUrl}")` : ''}`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center 28%',
                      color: '#fff',
                      textDecoration: 'none',
                      fontFamily: WW.serif,
                      fontSize: 13,
                      fontWeight: 600,
                      textShadow: '0 1px 3px rgba(0,0,0,.7)',
                      transition: `transform .25s ${WW.ease}`,
                      '@media (hover:hover) and (pointer:fine)': {
                        '&:hover': { transform: 'translateX(14px)' },
                      },
                      '&:focus-visible': {
                        outline: `2px solid ${WW.lilac}`,
                        outlineOffset: '1px',
                      },
                    }}
                  >
                    <Box
                      component="span"
                      sx={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {book.title}
                    </Box>
                  </Box>
                </motion.li>
              );
            })}
          </Box>
          {pile.length > SHOWN && (
            <Box component="p" sx={{ ...statTextSx, mt: 1, color: WW.mute }}>
              {t('stats.pages.below', { count: pile.length - SHOWN })}
            </Box>
          )}
          {stats.wantToReadPages > 0 && (
            <Box sx={{ mt: 3 }}>
              <Box
                role="progressbar"
                aria-label={t('stats.pages.goal', { pages: n(goal) })}
                aria-valuenow={percent}
                aria-valuemin={0}
                aria-valuemax={100}
                sx={{
                  height: 12,
                  borderRadius: '6px',
                  background: WW.track,
                  overflow: 'hidden',
                }}
              >
                <Box
                  sx={{
                    width: `${percent}%`,
                    height: '100%',
                    borderRadius: '6px',
                    background: WW.purple,
                  }}
                />
              </Box>
              <Box component="p" sx={{ ...statTextSx, mt: 1.25 }}>
                {t('stats.pages.left', {
                  percent,
                  left: n(stats.wantToReadPages),
                  goal: n(goal),
                })}
              </Box>
            </Box>
          )}
        </>
      )}
    </StatPanel>
  );
};
