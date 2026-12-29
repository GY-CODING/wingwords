'use client';

import { useTranslation } from '@/lib/i18n/I18nProvider';
import { lora } from '@/utils/fonts/fonts';
import { EBookStatus } from '@gycoding/nebula';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import HighlightOffIcon from '@mui/icons-material/HighlightOff';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import { Box, ButtonBase } from '@mui/material';

// nebula has no EBookStatus.DNF: the back stores NOT_FINISHED.
export const NOT_FINISHED = 'NOT_FINISHED' as EBookStatus;

export const READING_STATUSES = [
  {
    value: EBookStatus.WANT_TO_READ,
    labelKey: 'book.rating.status.wantToRead',
    // "Quiero leerlo" wrapped onto two lines in a quarter of the panel.
    shortKey: 'book.reading.status.wantToRead.short',
    color: '#fbbf24',
    Icon: BookmarkBorderIcon,
  },
  {
    value: EBookStatus.READING,
    labelKey: 'book.rating.status.reading',
    color: '#818cf8',
    Icon: MenuBookOutlinedIcon,
  },
  {
    value: EBookStatus.READ,
    labelKey: 'book.rating.status.read',
    color: '#6ee7b7',
    Icon: CheckCircleOutlineIcon,
  },
  {
    value: NOT_FINISHED,
    labelKey: 'book.rating.status.notFinished',
    color: '#f87171',
    Icon: HighlightOffIcon,
  },
];

interface ReadingStatusTilesProps {
  value: EBookStatus;
  onChange: (status: EBookStatus) => void;
  disabled?: boolean;
}

/** The four statuses side by side, icon over text, like the iOS sheet. */
export function ReadingStatusTiles({
  value,
  onChange,
  disabled,
}: Readonly<ReadingStatusTilesProps>) {
  const { t } = useTranslation();
  return (
    <Box
      role="radiogroup"
      aria-label={t('book.rating.section.status')}
      sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1 }}
    >
      {READING_STATUSES.map(
        ({ value: status, labelKey, shortKey, color, Icon }) => {
          const on = String(value) === String(status);
          return (
            <ButtonBase
              key={status}
              role="radio"
              aria-checked={on}
              aria-label={t(labelKey)}
              disabled={disabled}
              onClick={() => onChange(status)}
              sx={{
                minHeight: 66,
                flexDirection: 'column',
                gap: 0.5,
                px: 0.5,
                borderRadius: '14px',
                fontFamily: lora.style.fontFamily,
                fontSize: 12,
                lineHeight: 1.2,
                fontWeight: on ? 700 : 500,
                color: on ? color : 'rgba(255,255,255,0.75)',
                background: on ? `${color}29` : 'rgba(147,51,234,0.06)',
                border: '1px solid',
                borderColor: on ? `${color}80` : 'rgba(192,132,252,0.14)',
                transition: 'background-color .2s, border-color .2s, color .2s',
                '&:hover': {
                  background: on ? `${color}33` : 'rgba(147,51,234,0.12)',
                },
                '&:focus-visible': {
                  outline: `2px solid ${color}`,
                  outlineOffset: 2,
                },
              }}
            >
              <Icon sx={{ fontSize: 20 }} />
              {t(shortKey ?? labelKey)}
            </ButtonBase>
          );
        }
      )}
    </Box>
  );
}
