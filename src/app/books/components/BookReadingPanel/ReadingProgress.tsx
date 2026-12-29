'use client';

import { useTranslation } from '@/lib/i18n/I18nProvider';
import { lora } from '@/utils/fonts/fonts';
import { Box, ButtonBase, Slider, TextField } from '@mui/material';
import { truncatePercent } from '@/utils/functions/progress';

interface ReadingProgressProps {
  /** 0–100 in percent mode, pages read in pages mode. */
  value: number;
  onChange: (value: number) => void;
  isPercent: boolean;
  onModeChange: (isPercent: boolean) => void;
  pageCount?: number;
}

export function progressLabel(
  value: number,
  isPercent: boolean,
  pageCount: number | undefined,
  pagesSuffix: string
) {
  if (isPercent) return `${truncatePercent(value)} %`;
  return pageCount
    ? `${Math.round(value)} / ${pageCount} ${pagesSuffix}`
    : `${Math.round(value)} ${pagesSuffix}`;
}

/** Percentage / pages switch and a slider, as in the iOS sheet. */
export function ReadingProgress({
  value,
  onChange,
  isPercent,
  onModeChange,
  pageCount,
}: Readonly<ReadingProgressProps>) {
  const { t } = useTranslation();

  // Switching keeps the same point of the book when the page count is known.
  const switchMode = (toPercent: boolean) => {
    if (toPercent === isPercent) return;
    if (pageCount) {
      onChange(
        toPercent
          ? Math.round((value / pageCount) * 100)
          : Math.round((value / 100) * pageCount)
      );
    }
    onModeChange(toPercent);
  };

  const segment = (on: boolean) => ({
    minHeight: 36,
    borderRadius: '9px',
    fontFamily: lora.style.fontFamily,
    fontSize: 13,
    fontWeight: on ? 600 : 400,
    color: on ? '#fff' : 'rgba(255,255,255,0.6)',
    background: on ? 'rgba(147,51,234,0.45)' : 'transparent',
    transition: 'background-color .2s',
  });

  const max = isPercent ? 100 : pageCount;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
      <Box
        role="group"
        aria-label={t('book.rating.progress')}
        sx={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          p: '3px',
          borderRadius: '11px',
          background: 'rgba(255,255,255,0.05)',
        }}
      >
        <ButtonBase
          aria-pressed={isPercent}
          onClick={() => switchMode(true)}
          sx={segment(isPercent)}
        >
          {t('book.reading.progress.percent')}
        </ButtonBase>
        <ButtonBase
          aria-pressed={!isPercent}
          onClick={() => switchMode(false)}
          sx={segment(!isPercent)}
        >
          {t('book.reading.progress.pages')}
        </ButtonBase>
      </Box>
      {max ? (
        <Slider
          value={Math.min(Math.round(value), max)}
          min={0}
          max={max}
          step={1}
          onChange={(_, v) => onChange(v)}
          aria-label={t('book.rating.progress')}
          sx={{
            color: '#9333ea',
            height: 8,
            mx: 1,
            width: 'auto',
            '& .MuiSlider-rail': {
              background: 'rgba(255,255,255,0.12)',
              opacity: 1,
            },
            '& .MuiSlider-thumb': {
              width: 22,
              height: 22,
              background: '#fff',
              border: '3px solid #9333ea',
            },
          }}
        />
      ) : (
        <TextField
          type="number"
          size="small"
          value={Math.round(value)}
          onChange={(e) => onChange(Math.max(0, Number(e.target.value)))}
          slotProps={{
            htmlInput: { min: 0, 'aria-label': t('book.rating.progress') },
          }}
          sx={{ '& input': { color: '#fff' } }}
        />
      )}
    </Box>
  );
}
