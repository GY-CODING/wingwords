'use client';

import type HardcoverBook from '@/domain/HardcoverBook';
import { useSaveProgress } from '@/hooks/books/useSaveProgress';
import { useTranslation } from '@/hooks/useTranslation';
import { truncatePercent } from '@/utils/functions/progress';
import { toSceneBook } from '@/utils/three/sceneBooks';
import { Box, Slider } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { WwButton } from './WwButton';
import { WW, WW_STATUS } from './tokens';

interface ProgressEditorProps {
  book: HardcoverBook;
  size?: 'lg' | 'sm';
  /** Follows the bar while it moves, before anything is saved. 0..1 */
  onPreview?: (ratio: number) => void;
}

/** How far you are, on a bar you drag: nothing is saved until you say so. */
export const ProgressEditor: React.FC<ProgressEditorProps> = ({
  book,
  size = 'sm',
  onPreview,
}) => {
  const { t } = useTranslation();
  const { isSaving, failed, saveProgress, finish } = useSaveProgress(book);
  const { pageCount, pagesRead, progress } = toSceneBook(book);
  const max = pageCount > 0 ? pageCount : 100;
  const saved = Math.min(
    pageCount > 0 ? pagesRead : truncatePercent(progress * 100),
    max
  );
  const [value, setValue] = useState(saved);
  useEffect(() => setValue(saved), [saved, book.id]);
  useEffect(() => onPreview?.(value / max), [onPreview, value, max]);

  const large = size === 'lg';
  const percent =
    value === saved ? truncatePercent(progress * 100) : (value / max) * 100;
  const changed = value !== saved;
  const done = value === max;

  return (
    <Box
      component="form"
      onSubmit={(e: React.FormEvent) => {
        e.preventDefault();
        if (done) void finish();
        else if (changed) void saveProgress(value, pageCount);
      }}
      sx={{ fontFamily: WW.serif, color: WW.soft }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'baseline',
          flexWrap: 'wrap',
          gap: large ? 1.75 : 1.25,
        }}
      >
        <Box
          component="span"
          sx={{
            fontSize: large ? 64 : 30,
            lineHeight: 1,
            fontWeight: 600,
            color: WW_STATUS.READING,
          }}
        >
          {Math.trunc(percent)} %
        </Box>
        {pageCount > 0 && (
          <Box component="label" sx={{ fontSize: large ? 17 : 15 }}>
            {t('progress.page')}{' '}
            <Box
              component="input"
              type="number"
              inputMode="numeric"
              min={0}
              max={max}
              value={String(value)}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setValue(
                  Math.min(max, Math.max(0, Math.round(+e.target.value) || 0))
                )
              }
              sx={{
                width: `calc(${String(max).length}ch + 20px)`,
                py: 0.5,
                border: 0,
                borderRadius: '8px',
                background: WW.raised,
                color: WW.ink,
                font: 'inherit',
                fontWeight: 600,
                textAlign: 'center',
                appearance: 'textfield',
                '&::-webkit-inner-spin-button': { appearance: 'none' },
                '&:focus-visible': { outline: `2px solid ${WW.lilac}` },
              }}
            />{' '}
            {t('progress.of', { total: pageCount })}
          </Box>
        )}
      </Box>
      <Slider
        value={value}
        min={0}
        max={max}
        onChange={(_, v) => setValue(v as number)}
        aria-label={t('book.rating.progress')}
        sx={{
          display: 'block',
          mt: large ? 1 : 0.5,
          color: WW_STATUS.READING,
          height: large ? 10 : 8,
          '& .MuiSlider-rail': { background: WW.lineStrong, opacity: 1 },
          '& .MuiSlider-track': { border: 0 },
          '& .MuiSlider-thumb': {
            width: large ? 24 : 20,
            height: large ? 24 : 20,
            background: '#fff',
            border: `4px solid ${WW_STATUS.READING}`,
            '&::before': { boxShadow: 'none' },
          },
        }}
      />
      {(changed || done) && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 0.5 }}>
          <WwButton type="submit" size="sm" disabled={isSaving}>
            {done ? t('progress.finish') : t('progress.save')}
          </WwButton>
          {changed && (
            <WwButton
              variant="ghost"
              size="sm"
              disabled={isSaving}
              onClick={() => setValue(saved)}
            >
              {t('common.cancel')}
            </WwButton>
          )}
        </Box>
      )}
      {failed && (
        <Box role="alert" sx={{ mt: 1, fontSize: 15, color: '#FCA5A5' }}>
          {t('progress.error')}
        </Box>
      )}
    </Box>
  );
};
