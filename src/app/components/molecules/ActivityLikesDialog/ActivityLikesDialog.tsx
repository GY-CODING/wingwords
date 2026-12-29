'use client';

import CloseIcon from '@mui/icons-material/Close';
import {
  Box,
  Dialog,
  IconButton,
  SwipeableDrawer,
  Theme,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTranslation } from '@/hooks/useTranslation';
import { lora } from '@/utils/fonts/fonts';
import { LikersList } from './components/LikersList';

interface ActivityLikesDialogProps {
  open: boolean;
  /** Profile ids of who liked the activity. */
  likes: string[];
  onClose: () => void;
}

const TITLE_ID = 'activity-likes-title';
const SURFACE = {
  background: '#140c23',
  backgroundImage: 'none',
  border: '1px solid rgba(255, 255, 255, 0.08)',
  color: '#fff',
};

/** Who liked an activity: a window on desktop, a swipeable sheet on mobile. */
export function ActivityLikesDialog({
  open,
  likes,
  onClose,
}: Readonly<ActivityLikesDialogProps>) {
  const { t } = useTranslation();
  const isMobile = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('sm')
  );

  const content = (
    <>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pl: 2.5,
          pr: 1.5,
          py: 1.5,
          flexShrink: 0,
        }}
      >
        <Typography
          id={TITLE_ID}
          component="h2"
          sx={{
            fontFamily: lora.style.fontFamily,
            fontSize: 18,
            fontWeight: 700,
          }}
        >
          {t('activity.likes.title')}
          <Box
            component="span"
            sx={{ ml: 1, color: 'rgba(255, 255, 255, 0.5)', fontWeight: 500 }}
          >
            {likes.length}
          </Box>
        </Typography>
        <IconButton
          onClick={onClose}
          aria-label={t('activity.likes.close')}
          sx={{ color: 'rgba(255, 255, 255, 0.6)' }}
        >
          <CloseIcon sx={{ fontSize: 20 }} />
        </IconButton>
      </Box>
      <Box
        sx={{
          overflowY: 'auto',
          overscrollBehavior: 'contain',
          px: 1,
          pb: 'calc(12px + env(safe-area-inset-bottom))',
        }}
      >
        <LikersList likes={likes} onSelect={onClose} />
      </Box>
    </>
  );

  if (isMobile) {
    return (
      <SwipeableDrawer
        anchor="bottom"
        open={open}
        onClose={onClose}
        onOpen={() => {}}
        disableSwipeToOpen
        slotProps={{
          paper: {
            role: 'dialog',
            'aria-modal': true,
            'aria-labelledby': TITLE_ID,
            sx: {
              ...SURFACE,
              borderBottom: 0,
              borderRadius: '24px 24px 0 0',
              minHeight: '40dvh',
              maxHeight: '80dvh',
            },
          },
        }}
      >
        <Box
          aria-hidden
          sx={{
            width: 40,
            height: 4,
            mt: 1.25,
            mx: 'auto',
            flexShrink: 0,
            borderRadius: 999,
            background: 'rgba(255, 255, 255, 0.2)',
          }}
        />
        {content}
      </SwipeableDrawer>
    );
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      aria-labelledby={TITLE_ID}
      fullWidth
      maxWidth="xs"
      slotProps={{
        paper: {
          sx: {
            ...SURFACE,
            borderRadius: '24px',
            maxHeight: 'min(560px, 80vh)',
          },
        },
      }}
    >
      {content}
    </Dialog>
  );
}
