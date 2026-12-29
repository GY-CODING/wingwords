'use client';

import { WwStars } from '@/app/components/ww/WwStars';
import { WwCover } from '@/app/components/ww/WwCover';
import { cardSx, pressSx, WW } from '@/app/components/ww/tokens';
import HardcoverBook from '@/domain/HardcoverBook';
import { useReadingGoal } from '@/hooks/useReadingGoal';
import { useTranslation } from '@/lib/i18n/I18nProvider';
import { Box } from '@mui/material';
import Link from 'next/link';
import React, { useMemo, useState } from 'react';
import {
  finishedByDay,
  finishedInYear,
  goalPace,
  recentlyFinished,
} from '../../utils/homeData';

const h2 = {
  m: '0 0 16px',
  fontFamily: WW.serif,
  fontWeight: 600,
  fontSize: 24,
  color: WW.ink,
} as const;
const note = {
  m: '14px 0 0',
  fontFamily: WW.serif,
  fontSize: 15,
  color: WW.mute,
} as const;

const GoalCard: React.FC<{ books: HardcoverBook[]; now: Date }> = ({
  books,
  now,
}) => {
  const { t } = useTranslation();
  const [goal, setGoal] = useReadingGoal();
  const [editing, setEditing] = useState(false);
  const done = finishedInYear(books, now.getFullYear());
  const pace = goalPace(done, goal, now);
  const ratio = Math.min(1, done / goal);
  const left = Math.max(0, goal - done);
  const paceText =
    pace > 0
      ? t('dashboard.goal.ahead', { count: pace })
      : pace < 0
        ? t('dashboard.goal.behind', { count: -pace })
        : t('dashboard.goal.onPace');

  return (
    <Box
      component="section"
      aria-labelledby="goal-title"
      sx={{ ...cardSx, p: 3.5, display: 'flex', alignItems: 'center', gap: 3 }}
    >
      <svg
        width="116"
        height="116"
        viewBox="0 0 120 120"
        role="img"
        aria-label={t('dashboard.goal.ring', { done, goal })}
        style={{ flexShrink: 0 }}
      >
        <circle
          cx="60"
          cy="60"
          r="50"
          fill="none"
          stroke={WW.track}
          strokeWidth="10"
        />
        <circle
          cx="60"
          cy="60"
          r="50"
          fill="none"
          stroke={WW.purple}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${ratio * 314} 314`}
          transform="rotate(-90 60 60)"
          style={{ transition: `stroke-dasharray .8s ${WW.ease}` }}
        />
        <text
          x="60"
          y="68"
          textAnchor="middle"
          fontFamily={WW.serif}
          fontSize="28"
          fontWeight="600"
          fill={WW.ink}
        >
          {done}
        </text>
      </svg>
      <Box sx={{ minWidth: 0 }}>
        <Box component="h2" id="goal-title" sx={{ ...h2, mb: 0.75 }}>
          {t('dashboard.goal.title', { year: now.getFullYear() })}
        </Box>
        <Box
          component="p"
          sx={{
            m: 0,
            fontFamily: WW.serif,
            fontSize: 17,
            lineHeight: 1.45,
            color: WW.soft,
          }}
        >
          {left === 0
            ? t('dashboard.goal.reached', { done, goal })
            : `${t('dashboard.goal.progress', { done, goal, left })}. ${paceText}`}
        </Box>
        {editing ? (
          <Box
            component="form"
            onSubmit={(e: React.FormEvent) => {
              e.preventDefault();
              setEditing(false);
            }}
            sx={{ mt: 1.25, display: 'flex', gap: 1, alignItems: 'center' }}
          >
            <Box
              component="input"
              type="number"
              min={1}
              max={500}
              defaultValue={goal}
              aria-label={t('dashboard.goal.edit')}
              autoFocus
              onBlur={(e: React.FocusEvent<HTMLInputElement>) => {
                setGoal(Number(e.target.value));
                setEditing(false);
              }}
              sx={{
                width: 80,
                minHeight: 36,
                px: 1.25,
                borderRadius: '10px',
                border: 0,
                background: WW.raised,
                color: WW.ink,
                font: `16px ${WW.serif}`,
              }}
            />
          </Box>
        ) : (
          <Box
            component="button"
            type="button"
            onClick={() => setEditing(true)}
            sx={{
              mt: 1,
              p: 0,
              border: 0,
              background: 'none',
              color: WW.lilac,
              font: `15px ${WW.serif}`,
              cursor: 'pointer',
              ...pressSx,
            }}
          >
            {t('dashboard.goal.edit')}
          </Box>
        )}
      </Box>
    </Box>
  );
};

const MonthCard: React.FC<{ books: HardcoverBook[]; now: Date }> = ({
  books,
  now,
}) => {
  const { t, locale } = useTranslation();
  const days = useMemo(
    () => finishedByDay(books, now.getFullYear(), now.getMonth()),
    [books, now]
  );
  const total = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const offset =
    (new Date(now.getFullYear(), now.getMonth(), 1).getDay() + 6) % 7;
  const month = now.toLocaleDateString(locale, { month: 'long' });

  return (
    <Box
      component="section"
      aria-labelledby="month-title"
      sx={{ ...cardSx, p: 3.5 }}
    >
      <Box
        component="h2"
        id="month-title"
        sx={{ ...h2, textTransform: 'capitalize' }}
      >
        {month}
      </Box>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, minmax(0,1fr))',
          gap: '6px',
        }}
      >
        {Array.from({ length: offset }, (_, i) => (
          <span key={`o${i}`} />
        ))}
        {Array.from({ length: total }, (_, i) => {
          const n = i + 1;
          const b = days[n];
          const today = n === now.getDate();
          const cell = {
            aspectRatio: '2 / 3',
            borderRadius: '4px',
            p: '3px',
            boxSizing: 'border-box',
            fontFamily: WW.serif,
            fontSize: 11,
            display: 'block',
            position: 'relative',
            overflow: 'hidden',
          } as const;
          return b ? (
            <Box
              key={n}
              component={Link}
              href={`/books/${b.id}`}
              aria-label={`${n}: ${b.title}`}
              sx={{ ...cell, background: b.color, color: '#fff', ...pressSx }}
            >
              {b.coverUrl && (
                <Box
                  component="img"
                  src={b.coverUrl}
                  alt=""
                  loading="lazy"
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                />
              )}
              <Box
                component="span"
                sx={{
                  position: 'relative',
                  textShadow: '0 1px 2px rgba(0,0,0,.8)',
                }}
              >
                {n}
              </Box>
            </Box>
          ) : (
            <Box
              key={n}
              sx={{
                ...cell,
                background: today ? 'rgba(147,51,234,.25)' : '#19161E',
                color: today ? '#fff' : WW.faint,
              }}
            >
              {n}
            </Box>
          );
        })}
      </Box>
      <Box component="p" sx={note}>
        {t('dashboard.month.hint')}
      </Box>
    </Box>
  );
};

const RecentCard: React.FC<{ books: HardcoverBook[] }> = ({ books }) => {
  const { t } = useTranslation();
  const recent = useMemo(() => recentlyFinished(books, 3), [books]);
  if (recent.length === 0) return null;
  return (
    <Box
      component="section"
      aria-labelledby="recent-title"
      sx={{ ...cardSx, p: 3.5 }}
    >
      <Box component="h2" id="recent-title" sx={h2}>
        {t('dashboard.recent.title')}
      </Box>
      <Box sx={{ display: 'flex', gap: 1.5 }}>
        {recent.map((b) => (
          <Box
            key={b.id}
            component={Link}
            href={`/books/${b.id}`}
            sx={{ flex: 1, minWidth: 0, textDecoration: 'none', ...pressSx }}
          >
            <WwCover
              src={b.coverUrl}
              title={b.title}
              color={b.color}
              width="100%"
              radius={6}
            />
            {b.rating > 0 && (
              <Box sx={{ mt: 1 }}>
                <WwStars
                  value={b.rating}
                  size={15}
                  label={t('ww.rating.yours', { rating: b.rating })}
                />
              </Box>
            )}
          </Box>
        ))}
      </Box>
    </Box>
  );
};

export const HomeAside: React.FC<{ books: HardcoverBook[] }> = ({ books }) => {
  const { t } = useTranslation();
  const now = useMemo(() => new Date(), []);
  return (
    <Box
      component="aside"
      aria-label={t('dashboard.aside.label')}
      sx={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}
    >
      <GoalCard books={books} now={now} />
      <MonthCard books={books} now={now} />
      <RecentCard books={books} />
    </Box>
  );
};
