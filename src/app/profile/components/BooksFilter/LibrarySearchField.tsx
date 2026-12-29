import { useTranslation } from '@/hooks/useTranslation';
import { lora } from '@/utils/fonts/fonts';
import SearchIcon from '@mui/icons-material/Search';
import { InputAdornment, TextField } from '@mui/material';
import React from 'react';

interface LibrarySearchFieldProps {
  value: string;
  onChange: (search: string) => void;
}

/** Search in the library: in the filters panel, or on top of the list in two columns. */
export const LibrarySearchField: React.FC<LibrarySearchFieldProps> = ({
  value,
  onChange,
}) => {
  const { t } = useTranslation();
  return (
    <TextField
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={t('profile.filter.search')}
      size="small"
      fullWidth
      sx={{
        '& .MuiOutlinedInput-root': {
          background: 'rgba(255, 255, 255, 0.04)',
          borderRadius: '14px',
          color: '#fff',
          height: 44,
          '& fieldset': {
            borderColor: 'rgba(255, 255, 255, 0.08)',
            borderRadius: '14px',
          },
          '&:hover fieldset': { borderColor: 'rgba(168, 85, 247, 0.35)' },
          '&.Mui-focused fieldset': {
            borderColor: 'rgba(168, 85, 247, 0.55)',
            borderWidth: 1,
          },
          '& input': { fontFamily: lora.style.fontFamily, fontSize: 14 },
        },
      }}
      slotProps={{
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon
                sx={{ color: 'rgba(255, 255, 255, 0.4)', fontSize: 16 }}
              />
            </InputAdornment>
          ),
        },
      }}
    />
  );
};
