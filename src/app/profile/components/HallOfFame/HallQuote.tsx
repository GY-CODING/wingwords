'use client';

import AnimatedAlert from '@/app/components/atoms/Alert/Alert';
import { WwButton } from '@/app/components/ww/WwButton';
import { WW } from '@/app/components/ww/tokens';
import { useTranslation } from '@/hooks/useTranslation';
import { useUpdateHallOfFame } from '@/hooks/useUpdateHallOfFame';
import { ESeverity } from '@/utils/constants/ESeverity';
import { Box } from '@mui/material';
import React, { useState } from 'react';

const MAX = 200;
const quoteFont = {
  fontFamily: WW.serif,
  fontStyle: 'italic',
  fontSize: { xs: 24, md: 34 },
  lineHeight: 1.35,
  textAlign: 'center',
} as const;

interface HallQuoteProps {
  userId: string;
  quote: string;
  canEdit: boolean;
}

/** The quote over the stage. Its owner edits it in place, at the same size. */
export const HallQuote: React.FC<HallQuoteProps> = ({
  userId,
  quote,
  canEdit,
}) => {
  const { t } = useTranslation();
  const update = useUpdateHallOfFame(userId);
  const [draft, setDraft] = useState<string | null>(null);

  const save = async () => {
    if (draft === null || update.isLoading) return;
    if (draft === quote) return setDraft(null);
    try {
      await update.handleUpdateHallOfFame(draft);
      setDraft(null);
    } catch {
      // The alert says it; the draft stays so nothing typed is lost.
    }
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') setDraft(null);
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void save();
    }
  };

  return (
    <Box sx={{ maxWidth: 860, mx: 'auto', textAlign: 'center' }}>
      {draft !== null ? (
        <>
          <Box
            component="textarea"
            value={draft}
            autoFocus
            maxLength={MAX}
            rows={3}
            aria-label={t('profile.hof.quoteLabel')}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              setDraft(e.target.value)
            }
            onKeyDown={onKeyDown}
            sx={{
              ...quoteFont,
              width: '100%',
              boxSizing: 'border-box',
              p: 2,
              borderRadius: '14px',
              border: 0,
              background: WW.field,
              color: WW.ink,
              caretColor: WW.lilac,
              resize: 'none',
              '&:focus': { outline: `2px solid ${WW.lilac}` },
            }}
          />
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1,
              mt: 1.5,
            }}
          >
            <Box
              component="span"
              sx={{
                fontFamily: WW.serif,
                fontSize: 15,
                fontVariantNumeric: 'tabular-nums',
                color: WW.mute,
                mr: 1,
              }}
            >
              {draft.length}/{MAX}
            </Box>
            <WwButton size="sm" onClick={save} disabled={update.isLoading}>
              {t('common.save')}
            </WwButton>
            <WwButton variant="ghost" size="sm" onClick={() => setDraft(null)}>
              {t('common.cancel')}
            </WwButton>
          </Box>
        </>
      ) : (
        <>
          {quote && (
            <Box
              component="blockquote"
              sx={{
                ...quoteFont,
                m: 0,
                color: WW.lavender,
                textWrap: 'balance',
                overflowWrap: 'anywhere',
              }}
            >
              «{quote}»
            </Box>
          )}
          {canEdit && (
            <WwButton
              variant="ghost"
              size="sm"
              onClick={() => setDraft(quote)}
              sx={{ mt: 1, color: WW.lilac }}
            >
              {quote ? t('profile.hof.editQuote') : t('profile.hof.addQuote')}
            </WwButton>
          )}
        </>
      )}
      <AnimatedAlert
        open={update.isUpdated}
        severity={ESeverity.SUCCESS}
        message={t('hallOfFame.quote.updated')}
        onClose={() => update.setIsUpdated(false)}
      />
      <AnimatedAlert
        open={update.isError}
        severity={ESeverity.ERROR}
        message={t('hallOfFame.quote.updateError')}
        onClose={() => update.setIsError(false)}
      />
    </Box>
  );
};
