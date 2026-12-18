'use client';

import React, { useMemo, useState } from 'react';
import useSWR from 'swr';
import {
  Box,
  Chip,
  IconButton,
  InputAdornment,
  Skeleton,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CheckIcon from '@mui/icons-material/Check';
import SearchIcon from '@mui/icons-material/Search';
import Image from 'next/image';
import { lora } from '@/utils/fonts/fonts';
import { useTranslation } from '@/hooks/useTranslation';
import { useDebounce } from '@/hooks/useDebounce';
import HardcoverBook, { BookHelpers } from '@/domain/HardcoverBook';

interface AddBookSearchProps {
  existingIds: Set<string>;
  libraryBookIds: Set<string>;
  onAdd: (bookId: string) => Promise<void>;
}

export const AddBookSearch: React.FC<AddBookSearchProps> = ({
  existingIds,
  libraryBookIds,
  onAdd,
}) => {
  const { t } = useTranslation();
  const [query, setQuery] = useState('');
  const [addingId, setAddingId] = useState<string | null>(null);
  const debouncedQuery = useDebounce(query, 350);

  const swrKey = debouncedQuery.trim()
    ? `hardcover-search|${debouncedQuery.trim().toLowerCase()}`
    : null;

  const { data: rawResults, isLoading: isSearching } = useSWR<HardcoverBook[]>(
    swrKey,
    async () => {
      const r = await fetch('/api/hardcover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: debouncedQuery }),
      });
      if (!r.ok) return [];
      return r.json();
    },
    {
      dedupingInterval: 60_000,
      revalidateOnFocus: false,
      shouldRetryOnError: false,
      keepPreviousData: false,
    }
  );

  const results = useMemo(() => {
    if (!rawResults) return [];
    const sorted = [...rawResults].sort((a, b) => {
      const aInLib = libraryBookIds.has(String(a.id)) ? 0 : 1;
      const bInLib = libraryBookIds.has(String(b.id)) ? 0 : 1;
      return aInLib - bInLib;
    });
    return sorted.slice(0, 8);
  }, [rawResults, libraryBookIds]);

  const handleAdd = async (book: HardcoverBook) => {
    const id = String(book.id);
    setAddingId(id);
    await onAdd(id);
    setAddingId(null);
  };

  return (
    <Box sx={{ mt: 2, mb: 1 }}>
      <TextField
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t('lists.detail.search.placeholder')}
        size="small"
        fullWidth
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon
                  sx={{ fontSize: 18, color: 'rgba(255,255,255,0.3)' }}
                />
              </InputAdornment>
            ),
          },
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            fontFamily: lora.style.fontFamily,
            fontSize: 13,
            background: 'rgba(255,255,255,0.04)',
            borderRadius: '10px',
            color: '#fff',
            '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' },
            '&:hover fieldset': { borderColor: 'rgba(168,85,247,0.4)' },
            '&.Mui-focused fieldset': { borderColor: 'rgba(168,85,247,0.6)' },
          },
          '& input::placeholder': {
            color: 'rgba(255,255,255,0.3)',
            fontFamily: lora.style.fontFamily,
          },
        }}
      />

      {(isSearching || results.length > 0) && (
        <Box
          sx={{
            mt: 1,
            borderRadius: '10px',
            border: '1px solid rgba(255,255,255,0.08)',
            background: 'rgba(15,10,25,0.95)',
            backdropFilter: 'blur(12px)',
            overflow: 'hidden',
          }}
        >
          {isSearching && (
            <Box
              sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1 }}
            >
              {[1, 2, 3].map((i) => (
                <Box
                  key={i}
                  sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}
                >
                  <Skeleton
                    variant="rectangular"
                    width={32}
                    height={44}
                    sx={{
                      bgcolor: 'rgba(255,255,255,0.05)',
                      borderRadius: '4px',
                      flexShrink: 0,
                    }}
                  />
                  <Skeleton
                    variant="text"
                    width="60%"
                    height={16}
                    sx={{ bgcolor: 'rgba(255,255,255,0.05)' }}
                  />
                </Box>
              ))}
            </Box>
          )}
          {!isSearching &&
            results.map((book) => {
              const id = String(book.id);
              const already = existingIds.has(id);
              const inLibrary = libraryBookIds.has(id);
              return (
                <Box
                  key={id}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1.5,
                    px: 1.5,
                    py: 1,
                    borderBottom: '1px solid rgba(255,255,255,0.05)',
                    '&:last-child': { borderBottom: 'none' },
                    opacity: already ? 0.4 : 1,
                  }}
                >
                  <Box
                    sx={{
                      width: 32,
                      height: 44,
                      borderRadius: '4px',
                      overflow: 'hidden',
                      flexShrink: 0,
                      position: 'relative',
                      background: 'rgba(255,255,255,0.05)',
                    }}
                  >
                    <Image
                      src={BookHelpers.getDisplayCoverUrl(book)}
                      alt={book.title}
                      fill
                      style={{ objectFit: 'cover' }}
                      sizes="32px"
                      unoptimized
                    />
                  </Box>
                  <Typography
                    sx={{
                      fontFamily: lora.style.fontFamily,
                      fontSize: 12,
                      color: 'rgba(255,255,255,0.8)',
                      flex: 1,
                      minWidth: 0,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {BookHelpers.getDisplayTitle(book)}
                  </Typography>
                  {inLibrary && !already && (
                    <Chip
                      label={t('lists.detail.in-library')}
                      size="small"
                      sx={{
                        height: 18,
                        fontSize: 9,
                        fontFamily: lora.style.fontFamily,
                        fontWeight: 600,
                        background: 'rgba(168,85,247,0.12)',
                        color: '#c084fc',
                        border: '1px solid rgba(168,85,247,0.3)',
                        flexShrink: 0,
                        '& .MuiChip-label': { px: 1 },
                      }}
                    />
                  )}
                  <Tooltip
                    title={
                      already
                        ? t('lists.detail.already-in-list')
                        : t('lists.detail.add-to-list')
                    }
                    placement="left"
                  >
                    <span>
                      <IconButton
                        size="small"
                        disabled={already || addingId === id}
                        onClick={() => handleAdd(book)}
                        sx={{
                          flexShrink: 0,
                          width: 26,
                          height: 26,
                          background: already
                            ? 'transparent'
                            : 'rgba(168,85,247,0.15)',
                          color: already ? 'rgba(255,255,255,0.3)' : '#c084fc',
                          border: already
                            ? '1px solid rgba(255,255,255,0.1)'
                            : '1px solid rgba(168,85,247,0.4)',
                          '&:hover:not(:disabled)': {
                            background: 'rgba(168,85,247,0.3)',
                            color: '#fff',
                          },
                          '&.Mui-disabled': { opacity: 0.4 },
                        }}
                      >
                        {already ? (
                          <CheckIcon sx={{ fontSize: 13 }} />
                        ) : (
                          <AddIcon sx={{ fontSize: 13 }} />
                        )}
                      </IconButton>
                    </span>
                  </Tooltip>
                </Box>
              );
            })}
        </Box>
      )}
    </Box>
  );
};
