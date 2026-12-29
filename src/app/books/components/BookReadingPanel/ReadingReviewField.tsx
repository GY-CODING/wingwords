'use client';

import { useTranslation } from '@/lib/i18n/I18nProvider';
import { lora } from '@/utils/fonts/fonts';
import { TextField } from '@mui/material';

interface ReadingReviewFieldProps {
  value: string;
  onChange: (review: string) => void;
  disabled?: boolean;
}

/** Review textarea: grows only downwards, with the purple Wingwords scrollbar. */
export function ReadingReviewField({
  value,
  onChange,
  disabled,
}: Readonly<ReadingReviewFieldProps>) {
  const { t } = useTranslation();
  return (
    <TextField
      multiline
      rows={4}
      fullWidth
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={t('book.rating.review.placeholder')}
      disabled={disabled}
      slotProps={{
        htmlInput: { 'aria-label': t('book.reading.section.review') },
      }}
      sx={{
        '& .MuiOutlinedInput-root': {
          p: 0,
          borderRadius: '12px',
          background: 'rgba(255,255,255,0.04)',
          '& fieldset': { borderColor: 'rgba(192,132,252,0.18)' },
          '&:hover fieldset': { borderColor: 'rgba(192,132,252,0.32)' },
          '&.Mui-focused fieldset': { borderColor: '#9333ea', borderWidth: 1 },
        },
        '& textarea': {
          px: 1.5,
          py: 1.25,
          minHeight: 88,
          resize: 'vertical',
          color: '#fff',
          fontFamily: lora.style.fontFamily,
          fontSize: 14,
          lineHeight: 1.6,
          scrollbarWidth: 'thin',
          scrollbarColor: 'rgba(147,51,234,0.5) transparent',
          '&::placeholder': { color: 'rgba(255,255,255,0.45)', opacity: 1 },
          '&::-webkit-scrollbar': { width: 8 },
          '&::-webkit-scrollbar-track': { background: 'transparent' },
          '&::-webkit-scrollbar-thumb': {
            background: 'rgba(147,51,234,0.5)',
            borderRadius: 4,
            '&:hover': { background: 'rgba(147,51,234,0.7)' },
          },
          '&::-webkit-resizer': { background: 'transparent' },
        },
      }}
    />
  );
}
