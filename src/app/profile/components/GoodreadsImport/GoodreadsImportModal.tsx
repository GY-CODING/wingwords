'use client';

import React from 'react';
import {
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  LinearProgress,
  Slide,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import type { TransitionProps } from '@mui/material/transitions';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import BlockIcon from '@mui/icons-material/Block';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import Image from 'next/image';
import { lora } from '@/utils/fonts/fonts';
import { DEFAULT_COVER_IMAGE } from '@/utils/constants/constants';
import type HardcoverBook from '@/domain/HardcoverBook';
import { GoodreadsShelf } from '@/utils/goodreadsParser';
import type {
  ImportBookResult,
  ImportStatus,
} from '../../hooks/useGoodreadsImport';
import type {
  SaveProgress,
  SaveStatus,
} from '../../hooks/useGoodreadsImportSave';
import { useTranslation } from '@/hooks/useTranslation';

const SlideUp = React.forwardRef<
  unknown,
  TransitionProps & { children: React.ReactElement }
>(function SlideUp(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

type MatchedResult = ImportBookResult & { selectedCandidate: HardcoverBook };

interface GoodreadsImportModalProps {
  open: boolean;
  onClose: () => void;
  status: ImportStatus;
  results: ImportBookResult[];
  progress: { current: number; total: number };
  errorMessage: string | null;
  shelfFilter: GoodreadsShelf | 'all';
  onShelfFilterChange: (shelf: GoodreadsShelf | 'all') => void;
  onFileUpload: (file: File) => void;
  onSelectCandidate: (
    goodreadsId: string,
    candidate: HardcoverBook | null
  ) => void;
  onToggleSkipped: (goodreadsId: string) => void;
  onReset: () => void;
  onImport?: (selected: ImportBookResult[]) => void;
  saveStatus?: SaveStatus;
  saveProgress?: SaveProgress;
  saveError?: string | null;
  libraryBookIds?: Set<string>;
  importSource?: 'goodreads' | 'hardcover';
}

const SOURCE_CHIPS = {
  hardcover: {
    labelKey: 'profile.import.chip.hardcoverDetected',
    background: 'rgba(99,179,237,0.1)',
    color: '#90cdf4',
    border: '1px solid rgba(99,179,237,0.25)',
  },
  goodreads: {
    labelKey: 'profile.import.chip.goodreadsDetected',
    background: 'rgba(236,109,80,0.1)',
    color: '#f6a98a',
    border: '1px solid rgba(236,109,80,0.25)',
  },
};

const ROW_TONES = {
  skipped: {
    background: 'rgba(255,255,255,0.02)',
    border: '1px solid rgba(255,255,255,0.06)',
  },
  selected: {
    background: 'rgba(52,211,153,0.04)',
    border: '1px solid rgba(52,211,153,0.15)',
  },
  unmatched: {
    background: 'rgba(248,113,113,0.04)',
    border: '1px solid rgba(248,113,113,0.15)',
  },
};

/** What the import list shows for the current shelf, and what is ready to save. */
function summarizeResults(
  results: ImportBookResult[],
  shelfFilter: GoodreadsShelf | 'all',
  libraryBookIds?: Set<string>
) {
  const filteredResults = results.filter(
    (r) => shelfFilter === 'all' || r.source.shelf === shelfFilter
  );
  const selectedResults = filteredResults.filter(
    (r): r is MatchedResult => !r.skipped && r.selectedCandidate !== null
  );
  const selectableCount = filteredResults.filter(
    (r) => r.selectedCandidate !== null
  ).length;
  return {
    filteredResults,
    foundResults: filteredResults.filter((r) => r.candidates.length > 0),
    notFoundResults: filteredResults.filter((r) => r.candidates.length === 0),
    selectedResults,
    allSelected:
      selectableCount > 0 && selectedResults.length === selectableCount,
    alreadyInLibraryCount: selectedResults.filter((r) =>
      libraryBookIds?.has(r.selectedCandidate.id)
    ).length,
  };
}

export const GoodreadsImportModal: React.FC<GoodreadsImportModalProps> = ({
  open,
  onClose,
  status,
  results,
  progress,
  errorMessage,
  shelfFilter,
  onShelfFilterChange,
  onFileUpload,
  onSelectCandidate,
  onToggleSkipped,
  onReset,
  onImport,
  saveStatus = 'idle',
  saveProgress = {
    current: 0,
    total: 0,
    successCount: 0,
    errorCount: 0,
    failedTitles: [],
  },
  saveError = null,
  libraryBookIds,
  importSource = 'goodreads',
}) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const { t } = useTranslation();

  const shelfLabels: Record<GoodreadsShelf | 'all', string> = {
    all: t('profile.import.shelf.all'),
    read: t('profile.import.shelf.read'),
    'to-read': t('profile.import.shelf.toRead'),
    'currently-reading': t('profile.import.shelf.reading'),
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileUpload(file);
    // Reset input so same file can be re-uploaded
    e.target.value = '';
  };

  const {
    filteredResults,
    foundResults,
    notFoundResults,
    selectedResults,
    allSelected,
    alreadyInLibraryCount,
  } = summarizeResults(results, shelfFilter, libraryBookIds);

  const handleSelectAll = () => {
    filteredResults.forEach((r) => {
      if (r.selectedCandidate === null) return;
      if (allSelected === r.skipped) return;
      onToggleSkipped(r.source.goodreadsId);
    });
  };

  const isSearching = status === 'searching';
  const isDone = status === 'done';
  const isSaving = saveStatus === 'saving';
  const isSaved = saveStatus === 'done';
  const hasSaveError = saveStatus === 'error';

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      slots={{ transition: isMobile ? SlideUp : undefined }}
      sx={{
        ...(isMobile && {
          '& .MuiDialog-container': {
            alignItems: 'flex-end',
          },
        }),
      }}
      slotProps={{
        paper: {
          sx: {
            background: 'rgba(18, 10, 30, 0.97)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(147, 51, 234, 0.2)',
            ...(isMobile
              ? {
                  borderRadius: '24px 24px 0 0',
                  maxHeight: '92vh',
                  margin: 0,
                  maxWidth: '100% !important',
                  width: '100%',
                }
              : {
                  borderRadius: '20px',
                  maxHeight: '90vh',
                }),
          },
        },
      }}
    >
      {isMobile && (
        <Box
          sx={{
            width: 40,
            height: 4,
            borderRadius: 2,
            background: 'rgba(255,255,255,0.15)',
            mx: 'auto',
            mt: 1.5,
            mb: 0.5,
          }}
        />
      )}
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 1,
          borderBottom: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            flexWrap: 'wrap',
          }}
        >
          <FileDownloadIcon sx={{ color: '#a855f7', fontSize: 24 }} />
          <Typography
            sx={{
              fontFamily: lora.style.fontFamily,
              fontWeight: 700,
              fontSize: 20,
              color: '#fff',
            }}
          >
            {t('profile.import.title')}
          </Typography>
          {status === 'idle' ? (
            <Box sx={{ display: 'flex', gap: 0.75 }}>
              <Chip
                label="Goodreads"
                size="small"
                sx={{
                  background: 'rgba(236,109,80,0.1)',
                  color: '#f6a98a',
                  border: '1px solid rgba(236,109,80,0.25)',
                  height: 20,
                  fontSize: 11,
                  fontFamily: lora.style.fontFamily,
                }}
              />
              <Chip
                label="Hardcover"
                size="small"
                sx={{
                  background: 'rgba(99,179,237,0.1)',
                  color: '#90cdf4',
                  border: '1px solid rgba(99,179,237,0.25)',
                  height: 20,
                  fontSize: 11,
                  fontFamily: lora.style.fontFamily,
                }}
              />
            </Box>
          ) : (
            <Chip
              label={t(SOURCE_CHIPS[importSource].labelKey)}
              size="small"
              sx={{
                background: SOURCE_CHIPS[importSource].background,
                color: SOURCE_CHIPS[importSource].color,
                border: SOURCE_CHIPS[importSource].border,
                height: 20,
                fontSize: 11,
                fontFamily: lora.style.fontFamily,
              }}
            />
          )}
        </Box>
        <IconButton
          onClick={onClose}
          size="small"
          sx={{ color: 'rgba(255,255,255,0.5)', '&:hover': { color: '#fff' } }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent
        sx={{ p: 3, display: 'flex', flexDirection: 'column', gap: 3 }}
      >
        {/* Step 1: Upload */}
        {status === 'idle' && <UploadStep onFileChange={handleFileChange} />}

        {/* Parsing */}
        {status === 'parsing' && (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 2,
              py: 4,
            }}
          >
            <CircularProgress sx={{ color: '#a855f7' }} />
            <Typography
              sx={{
                color: 'rgba(255,255,255,0.6)',
                fontFamily: lora.style.fontFamily,
              }}
            >
              {t('profile.import.status.parsing')}
            </Typography>
          </Box>
        )}

        {/* Error */}
        {status === 'error' && (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 2,
              py: 4,
            }}
          >
            <Typography
              sx={{ color: '#f87171', fontFamily: lora.style.fontFamily }}
            >
              {errorMessage ?? t('profile.import.error.generic')}
            </Typography>
            <Button
              variant="outlined"
              onClick={onReset}
              sx={{ borderColor: 'rgba(147,51,234,0.4)', color: '#e9d5ff' }}
            >
              {t('profile.import.action.tryAgain')}
            </Button>
          </Box>
        )}

        {/* Saving */}
        {isSaving && <SavingProgress saveProgress={saveProgress} />}

        {/* Save done */}
        {isSaved && (
          <SaveSummary saveProgress={saveProgress} onClose={onClose} />
        )}

        {hasSaveError && (
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 2,
              py: 4,
            }}
          >
            <Typography
              sx={{ color: '#f87171', fontFamily: lora.style.fontFamily }}
            >
              {saveError ?? t('profile.import.error.importFailed')}
            </Typography>
            <Button
              variant="outlined"
              onClick={onReset}
              sx={{
                borderColor: 'rgba(147,51,234,0.4)',
                color: '#e9d5ff',
                fontFamily: lora.style.fontFamily,
                textTransform: 'none',
              }}
            >
              {t('profile.import.action.tryAgain')}
            </Button>
          </Box>
        )}

        {/* Searching / Done */}
        {(isSearching || isDone) && !isSaving && !isSaved && !hasSaveError && (
          <>
            {/* Progress bar */}
            {isSearching && (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography
                    sx={{
                      color: 'rgba(255,255,255,0.5)',
                      fontSize: 12,
                      mt: 2,
                      fontFamily: lora.style.fontFamily,
                    }}
                  >
                    {importSource === 'hardcover'
                      ? t('profile.import.status.fetchingHardcover')
                      : t('profile.import.status.searching')}
                  </Typography>
                  <Typography
                    sx={{
                      color: 'rgba(255,255,255,0.5)',
                      fontSize: 12,
                      fontFamily: lora.style.fontFamily,
                    }}
                  >
                    {progress.current} / {progress.total}
                  </Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={
                    progress.total > 0
                      ? (progress.current / progress.total) * 100
                      : 0
                  }
                  sx={{
                    borderRadius: 4,
                    bgcolor: 'rgba(147,51,234,0.12)',
                    '& .MuiLinearProgress-bar': { bgcolor: '#a855f7' },
                  }}
                />
              </Box>
            )}

            {/* Shelf filter */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                flexWrap: 'wrap',
                pt: 2,
              }}
            >
              <Typography
                sx={{
                  color: 'rgba(255,255,255,0.5)',
                  fontSize: 13,
                  fontFamily: lora.style.fontFamily,
                }}
              >
                {t('profile.import.filter.label')}
              </Typography>
              <ToggleButtonGroup
                value={shelfFilter}
                exclusive
                onChange={(_, val) => val && onShelfFilterChange(val)}
                size="small"
                sx={{
                  '& .MuiToggleButton-root': {
                    color: 'rgba(255,255,255,0.5)',
                    borderColor: 'rgba(147,51,234,0.2)',
                    fontFamily: lora.style.fontFamily,
                    fontSize: 12,
                    py: 0.4,
                    px: 1.5,
                    '&.Mui-selected': {
                      color: '#e9d5ff',
                      background: 'rgba(147,51,234,0.2)',
                      borderColor: 'rgba(147,51,234,0.5)',
                    },
                  },
                }}
              >
                {(['all', 'read', 'to-read', 'currently-reading'] as const).map(
                  (s) => (
                    <ToggleButton key={s} value={s}>
                      {shelfLabels[s]}
                    </ToggleButton>
                  )
                )}
              </ToggleButtonGroup>

              {isDone && (
                <Box
                  sx={{
                    ml: 'auto',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  <Button
                    size="small"
                    onClick={handleSelectAll}
                    sx={{
                      color: 'rgba(255,255,255,0.4)',
                      fontFamily: lora.style.fontFamily,
                      fontSize: 11,
                      minWidth: 0,
                      textTransform: 'none',
                      '&:hover': { color: '#e9d5ff' },
                    }}
                  >
                    {allSelected
                      ? t('profile.import.action.deselectAll')
                      : t('profile.import.action.selectAll')}
                  </Button>
                  <Chip
                    label={t('profile.import.chip.selected', {
                      count: selectedResults.length,
                    })}
                    size="small"
                    sx={{
                      background: 'rgba(52,211,153,0.12)',
                      color: '#34d399',
                      border: '1px solid rgba(52,211,153,0.3)',
                      fontFamily: lora.style.fontFamily,
                    }}
                  />
                </Box>
              )}
            </Box>

            <Divider sx={{ borderColor: 'rgba(255,255,255,0.06)' }} />

            {/* Results list */}
            <Box
              sx={{
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: 1.5,
                maxHeight: '50vh',
                pr: 0.5,
              }}
            >
              {filteredResults.length === 0 && (
                <Typography
                  sx={{
                    color: 'rgba(255,255,255,0.4)',
                    fontFamily: lora.style.fontFamily,
                    textAlign: 'center',
                    py: 4,
                  }}
                >
                  {t('profile.import.empty.shelf')}
                </Typography>
              )}
              {foundResults.map((result) => (
                <BookResultRow
                  key={result.source.goodreadsId}
                  result={result}
                  onSelectCandidate={onSelectCandidate}
                  onToggleSkipped={onToggleSkipped}
                  libraryBookIds={libraryBookIds}
                />
              ))}

              {/* Not found on Hardcover — only show after search is done */}
              {isDone && notFoundResults.length > 0 && (
                <Box
                  sx={{
                    mt: 1,
                    borderTop: '1px solid rgba(248,113,113,0.15)',
                    pt: 2,
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      mb: 1.5,
                    }}
                  >
                    <BlockIcon sx={{ color: '#f87171', fontSize: 16 }} />
                    <Typography
                      sx={{
                        color: '#f87171',
                        fontSize: 13,
                        fontFamily: lora.style.fontFamily,
                        fontWeight: 600,
                      }}
                    >
                      {t('profile.import.notFound', {
                        count: notFoundResults.length,
                      })}
                    </Typography>
                  </Box>
                  <Box
                    sx={{ display: 'flex', flexDirection: 'column', gap: 0.75 }}
                  >
                    {notFoundResults.map((r) => (
                      <Box
                        key={r.source.goodreadsId}
                        sx={{
                          display: 'flex',
                          alignItems: 'baseline',
                          gap: 1,
                          px: 1.5,
                          py: 0.75,
                          borderRadius: '8px',
                          background: 'rgba(248,113,113,0.05)',
                          border: '1px solid rgba(248,113,113,0.12)',
                        }}
                      >
                        <Typography
                          sx={{
                            color: 'rgba(255,255,255,0.7)',
                            fontSize: 13,
                            fontFamily: lora.style.fontFamily,
                            fontWeight: 600,
                            flex: 1,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {r.source.title}
                        </Typography>
                        <Typography
                          sx={{
                            color: 'rgba(255,255,255,0.35)',
                            fontSize: 12,
                            fontFamily: lora.style.fontFamily,
                            flexShrink: 0,
                          }}
                        >
                          {r.source.author}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </Box>
              )}
            </Box>

            {/* Footer */}
            {isDone && (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  pt: 1,
                  borderTop: '1px solid rgba(255,255,255,0.06)',
                  gap: 2,
                  flexWrap: 'wrap',
                }}
              >
                <Button
                  variant="text"
                  onClick={onReset}
                  sx={{
                    color: 'rgba(255,255,255,0.4)',
                    fontFamily: lora.style.fontFamily,
                    fontSize: 13,
                    textTransform: 'none',
                  }}
                >
                  {t('profile.import.action.uploadAnother')}
                </Button>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'flex-end',
                    gap: 0.5,
                  }}
                >
                  {alreadyInLibraryCount > 0 && (
                    <Typography
                      sx={{
                        color: 'rgba(129,140,248,0.8)',
                        fontSize: 11,
                        fontFamily: lora.style.fontFamily,
                      }}
                    >
                      {t('profile.import.alreadyInLibrary', {
                        count: alreadyInLibraryCount,
                      })}
                    </Typography>
                  )}
                  <Button
                    variant="contained"
                    disabled={selectedResults.length === 0 || isSaving}
                    onClick={() => onImport?.(selectedResults)}
                    sx={{
                      background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
                      color: '#fff',
                      fontFamily: lora.style.fontFamily,
                      fontWeight: 600,
                      borderRadius: '10px',
                      textTransform: 'none',
                      px: 3,
                      '&:hover': {
                        background: 'linear-gradient(135deg, #6d28d9, #9333ea)',
                      },
                      '&.Mui-disabled': {
                        background: 'rgba(147,51,234,0.15)',
                        color: 'rgba(255,255,255,0.3)',
                      },
                    }}
                  >
                    {selectedResults.length === 1
                      ? t('profile.import.action.importSingular', {
                          count: selectedResults.length,
                        })
                      : t('profile.import.action.importPlural', {
                          count: selectedResults.length,
                        })}
                  </Button>
                </Box>
              </Box>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

// ─── Sub-components ──────────────────────────────────────────────────────────

/** Bar and count while the chosen books are being saved. */
const SavingProgress: React.FC<{ saveProgress: SaveProgress }> = ({
  saveProgress,
}) => {
  const { t } = useTranslation();
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2,
        py: 4,
      }}
    >
      <CircularProgress sx={{ color: '#a855f7' }} />
      <Typography
        sx={{
          color: 'rgba(255,255,255,0.6)',
          fontFamily: lora.style.fontFamily,
        }}
      >
        {t('profile.import.status.saving')}
      </Typography>
      <Box
        sx={{
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          gap: 0.5,
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography
            sx={{
              color: 'rgba(255,255,255,0.4)',
              fontSize: 12,
              fontFamily: lora.style.fontFamily,
            }}
          >
            {t('profile.import.progress.status', {
              saved: saveProgress.successCount,
              failed: saveProgress.errorCount,
            })}
          </Typography>
          <Typography
            sx={{
              color: 'rgba(255,255,255,0.4)',
              fontSize: 12,
              fontFamily: lora.style.fontFamily,
            }}
          >
            {saveProgress.current} / {saveProgress.total}
          </Typography>
        </Box>
        <LinearProgress
          variant="determinate"
          value={
            saveProgress.total > 0
              ? (saveProgress.current / saveProgress.total) * 100
              : 0
          }
          sx={{
            borderRadius: 4,
            bgcolor: 'rgba(147,51,234,0.12)',
            '& .MuiLinearProgress-bar': { bgcolor: '#a855f7' },
          }}
        />
      </Box>
    </Box>
  );
};

interface SaveSummaryProps {
  saveProgress: SaveProgress;
  onClose: () => void;
}

/** What the import saved, what failed and the button to close. */
const SaveSummary: React.FC<SaveSummaryProps> = ({ saveProgress, onClose }) => {
  const { t } = useTranslation();
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2,
        py: 4,
      }}
    >
      <CheckCircleIcon sx={{ color: '#34d399', fontSize: 48 }} />
      <Typography
        sx={{
          fontFamily: lora.style.fontFamily,
          fontWeight: 700,
          fontSize: 18,
          color: '#fff',
        }}
      >
        {t('profile.import.status.done')}
      </Typography>
      <Box sx={{ display: 'flex', gap: 1 }}>
        {saveProgress.successCount > 0 && (
          <Chip
            label={t('profile.import.chip.saved', {
              count: saveProgress.successCount,
            })}
            sx={{
              background: 'rgba(52,211,153,0.12)',
              color: '#34d399',
              border: '1px solid rgba(52,211,153,0.3)',
              fontFamily: lora.style.fontFamily,
            }}
          />
        )}
        {saveProgress.errorCount > 0 && (
          <Chip
            label={t('profile.import.chip.failed', {
              count: saveProgress.errorCount,
            })}
            sx={{
              background: 'rgba(248,113,113,0.1)',
              color: '#f87171',
              border: '1px solid rgba(248,113,113,0.3)',
              fontFamily: lora.style.fontFamily,
            }}
          />
        )}
      </Box>

      {/* Failed titles list */}
      {saveProgress.failedTitles.length > 0 && (
        <Box
          sx={{
            width: '100%',
            borderRadius: '10px',
            background: 'rgba(248,113,113,0.06)',
            border: '1px solid rgba(248,113,113,0.18)',
            p: 1.5,
          }}
        >
          <Typography
            sx={{
              color: '#f87171',
              fontSize: 12,
              fontFamily: lora.style.fontFamily,
              fontWeight: 600,
              mb: 1,
            }}
          >
            {t('profile.import.error.couldNotSave')}
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            {saveProgress.failedTitles.map((title) => (
              <Box
                key={title}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.75,
                }}
              >
                <BlockIcon
                  sx={{ color: '#f87171', fontSize: 13, flexShrink: 0 }}
                />
                <Typography
                  sx={{
                    color: 'rgba(255,255,255,0.6)',
                    fontSize: 12,
                    fontFamily: lora.style.fontFamily,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {title}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      )}

      <Button
        variant="outlined"
        onClick={onClose}
        sx={{
          borderColor: 'rgba(147,51,234,0.4)',
          color: '#e9d5ff',
          fontFamily: lora.style.fontFamily,
          textTransform: 'none',
        }}
      >
        {t('profile.import.action.close')}
      </Button>
    </Box>
  );
};

interface UploadStepProps {
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const UploadStep: React.FC<UploadStepProps> = ({ onFileChange }) => {
  const { t } = useTranslation();
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 3,
        py: 4,
      }}
    >
      <Box
        sx={{
          width: 72,
          height: 72,
          borderRadius: '50%',
          background: 'rgba(147,51,234,0.1)',
          border: '2px dashed rgba(147,51,234,0.4)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <FileDownloadIcon sx={{ color: '#a855f7', fontSize: 32 }} />
      </Box>
      <Box sx={{ textAlign: 'center' }}>
        <Typography
          sx={{
            fontFamily: lora.style.fontFamily,
            fontWeight: 600,
            fontSize: 18,
            color: '#fff',
            mb: 1,
          }}
        >
          {t('profile.import.upload.title')}
        </Typography>
        <Box
          sx={{ display: 'flex', justifyContent: 'center', gap: 1, mb: 1.5 }}
        >
          <Chip
            label="Goodreads"
            size="small"
            sx={{
              background: 'rgba(236,109,80,0.1)',
              color: '#f6a98a',
              border: '1px solid rgba(236,109,80,0.25)',
              fontFamily: lora.style.fontFamily,
              fontSize: 12,
            }}
          />
          <Chip
            label="Hardcover"
            size="small"
            sx={{
              background: 'rgba(99,179,237,0.1)',
              color: '#90cdf4',
              border: '1px solid rgba(99,179,237,0.25)',
              fontFamily: lora.style.fontFamily,
              fontSize: 12,
            }}
          />
        </Box>
        <Typography
          sx={{
            color: 'rgba(255,255,255,0.4)',
            fontSize: 13,
            fontFamily: lora.style.fontFamily,
          }}
        >
          {t('profile.import.upload.hint')}
        </Typography>
      </Box>
      {/* A label opens the file picker by itself, with no ref to click. */}
      <Button
        variant="contained"
        component="label"
        sx={{
          background: 'linear-gradient(135deg, #7c3aed, #a855f7)',
          color: '#fff',
          fontFamily: lora.style.fontFamily,
          fontWeight: 600,
          borderRadius: '12px',
          px: 4,
          py: 1.2,
          '&:hover': {
            background: 'linear-gradient(135deg, #6d28d9, #9333ea)',
          },
        }}
      >
        {t('profile.import.upload.button')}
        <input
          type="file"
          accept=".csv,text/csv,text/plain,application/csv"
          hidden
          onChange={onFileChange}
        />
      </Button>
    </Box>
  );
};
// ─── BookResultRow ───────────────────────────────────────────────────────────

interface BookResultRowProps {
  result: ImportBookResult;
  onSelectCandidate: (
    goodreadsId: string,
    candidate: HardcoverBook | null
  ) => void;
  onToggleSkipped: (goodreadsId: string) => void;
  libraryBookIds?: Set<string>;
}

const BookResultRow: React.FC<BookResultRowProps> = ({
  result,
  onSelectCandidate,
  onToggleSkipped,
  libraryBookIds,
}) => {
  const { source, candidates, selectedCandidate, skipped } = result;
  // Rows here always have candidates: books without any are listed apart.
  const isSelected = !skipped && selectedCandidate !== null;
  const hasMatch = selectedCandidate !== null;
  const isAlreadyInLibrary =
    hasMatch && !!libraryBookIds?.has(selectedCandidate.id);

  const renderMatch = () => {
    if (isSelected) {
      return <CheckCircleIcon sx={{ color: '#34d399', fontSize: 16 }} />;
    }
    if (hasMatch) {
      return (
        <BlockIcon sx={{ color: 'rgba(255,255,255,0.25)', fontSize: 16 }} />
      );
    }
    return <BlockIcon sx={{ color: '#f87171', fontSize: 16 }} />;
  };

  let tone = ROW_TONES.unmatched;
  if (skipped) tone = ROW_TONES.skipped;
  else if (isSelected) tone = ROW_TONES.selected;

  return (
    <Box
      sx={{
        display: 'flex',
        gap: 1.5,
        p: 1.5,
        borderRadius: '12px',
        background: tone.background,
        border: tone.border,
        opacity: skipped ? 0.45 : 1,
        transition: 'all 0.2s ease',
        alignItems: 'flex-start',
      }}
    >
      {/* Checkbox — disabled without a match */}
      <Box sx={{ pt: 0.25, flexShrink: 0 }}>
        <span>
          <Checkbox
            checked={isSelected}
            disabled={!hasMatch}
            onChange={() => onToggleSkipped(source.goodreadsId)}
            size="small"
            sx={{
              p: 0,
              color: 'rgba(255,255,255,0.25)',
              '&.Mui-checked': { color: '#a855f7' },
              '&.Mui-disabled': { color: 'rgba(255,255,255,0.12)' },
            }}
          />
        </span>
      </Box>

      {/* Match quality icon */}
      <Box sx={{ pt: 0.5, flexShrink: 0 }}>{renderMatch()}</Box>

      {/* Source info */}
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography
          sx={{
            fontFamily: lora.style.fontFamily,
            fontWeight: 600,
            fontSize: 14,
            color: '#fff',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {source.title}
        </Typography>
        <Typography
          sx={{
            color: 'rgba(255,255,255,0.5)',
            fontSize: 12,
            fontFamily: lora.style.fontFamily,
          }}
        >
          {source.author}
        </Typography>
        <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5, flexWrap: 'wrap' }}>
          <Chip
            label={source.shelf}
            size="small"
            sx={{
              height: 18,
              fontSize: 10,
              fontFamily: lora.style.fontFamily,
              background: 'rgba(147,51,234,0.12)',
              color: '#c084fc',
              border: '1px solid rgba(147,51,234,0.2)',
            }}
          />
          {source.myRating > 0 && (
            <Chip
              label={`★ ${source.myRating}/5`}
              size="small"
              sx={{
                height: 18,
                fontSize: 10,
                fontFamily: lora.style.fontFamily,
                background: 'rgba(251,191,36,0.1)',
                color: '#fbbf24',
                border: '1px solid rgba(251,191,36,0.2)',
              }}
            />
          )}
          {source.dateAdded && (
            <Chip
              label={`Added ${source.dateAdded}`}
              size="small"
              sx={{
                height: 18,
                fontSize: 10,
                fontFamily: lora.style.fontFamily,
                background: 'rgba(99,179,237,0.08)',
                color: '#90cdf4',
                border: '1px solid rgba(99,179,237,0.2)',
              }}
            />
          )}
          {source.dateRead && (
            <Chip
              label={`Finished ${source.dateRead}`}
              size="small"
              sx={{
                height: 18,
                fontSize: 10,
                fontFamily: lora.style.fontFamily,
                background: 'rgba(52,211,153,0.08)',
                color: '#6ee7b7',
                border: '1px solid rgba(52,211,153,0.2)',
              }}
            />
          )}
          {isAlreadyInLibrary && (
            <Chip
              label="In library"
              size="small"
              sx={{
                height: 18,
                fontSize: 10,
                fontFamily: lora.style.fontFamily,
                background: 'rgba(129,140,248,0.1)',
                color: '#818cf8',
                border: '1px solid rgba(129,140,248,0.3)',
              }}
            />
          )}
        </Box>
        {source.review && (
          <Typography
            sx={{
              color: 'rgba(255,255,255,0.35)',
              fontSize: 11,
              fontFamily: lora.style.fontFamily,
              fontStyle: 'italic',
              mt: 0.5,
              overflow: 'hidden',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
            }}
          >
            &ldquo;{source.review}&rdquo;
          </Typography>
        )}
      </Box>

      {/* Candidate list (horizontal scrollable thumbnails) */}
      <Stack
        direction="row"
        spacing={0.75}
        sx={{ flexShrink: 0, alignItems: 'center' }}
      >
        {candidates.map((candidate) => {
          const isSelected = selectedCandidate?.id === candidate.id;
          const coverUrl = candidate.cover.url || DEFAULT_COVER_IMAGE;
          return (
            <Box
              key={candidate.id}
              onClick={() =>
                onSelectCandidate(
                  source.goodreadsId,
                  isSelected ? null : candidate
                )
              }
              sx={{
                width: 40,
                height: 60,
                borderRadius: '6px',
                overflow: 'hidden',
                cursor: 'pointer',
                border: isSelected
                  ? '2px solid #a855f7'
                  : '2px solid transparent',
                transition: 'border-color 0.15s ease, transform 0.15s ease',
                flexShrink: 0,
                position: 'relative',
                '&:hover': {
                  transform: 'scale(1.08)',
                  border: isSelected
                    ? '2px solid #a855f7'
                    : '2px solid rgba(168,85,247,0.5)',
                },
              }}
            >
              <Image
                src={coverUrl}
                alt={candidate.title}
                fill
                sizes="40px"
                style={{ objectFit: 'cover' }}
                unoptimized
              />
              {libraryBookIds?.has(candidate.id) && (
                <Box
                  sx={{
                    position: 'absolute',
                    bottom: 2,
                    right: 2,
                    width: 14,
                    height: 14,
                    borderRadius: '50%',
                    background: '#818cf8',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 0 0 1.5px rgba(18,10,30,0.9)',
                  }}
                >
                  <CheckCircleIcon sx={{ color: '#fff', fontSize: 10 }} />
                </Box>
              )}
            </Box>
          );
        })}
      </Stack>
    </Box>
  );
};

export default GoodreadsImportModal;
