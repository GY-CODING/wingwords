import { Box, Skeleton } from '@mui/material';
import React from 'react';
import { bigPage } from '@/utils/layout/bigScreen';

// At 3–5 % white the blocks were nearly invisible on the black page.
const SKEL = { bgcolor: 'rgba(255,255,255,0.08)' } as const;
const SKEL_DIM = { bgcolor: 'rgba(255,255,255,0.06)' } as const;
const SKEL_PURPLE = { bgcolor: 'rgba(147,51,234,0.16)' } as const;
// Status buttons at rest, the same purple as the reading panel.
const SKEL_PURPLE_SOFT = { bgcolor: 'rgba(147,51,234,0.1)' } as const;

/** Description lines: [key, width]; widths repeat, so they cannot be the key. */
const LINE_WIDTHS = [
  ['l1', '100%'],
  ['l2', '97%'],
  ['l3', '100%'],
  ['l4', '93%'],
  ['l5', '99%'],
  ['l6', '70%'],
] as const;

const Block = ({
  w,
  h,
  r = '8px',
  tone = SKEL_DIM,
  mb = 0,
}: {
  w: number | string | Record<string, number | string>;
  h: number;
  r?: string;
  tone?: Record<string, string>;
  mb?: number;
}) => (
  <Skeleton
    variant="rectangular"
    animation="pulse"
    sx={{ width: w, height: h, borderRadius: r, mb, maxWidth: '100%', ...tone }}
  />
);

/** Same layout as `books/[id]/page.tsx` (cover + reading panel, then info), centred on mobile like the page. */
const BookDetailsSkeleton: React.FC = () => (
  <Box aria-hidden sx={{ minHeight: '100vh', pb: { xs: '80px', md: '120px' } }}>
    <Box
      sx={{
        width: '100%',
        maxWidth: 1200,
        mx: 'auto',
        px: { xs: 2, sm: 4, md: 6 },
        pt: { xs: 5, md: 9 },
        ...bigPage('86%'),
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        gap: { xs: 4, md: 7 },
        alignItems: { xs: 'center', md: 'flex-start' },
      }}
    >
      {/* Cover + status button + Hall of Fame */}
      <Box
        sx={{
          flexShrink: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 1.5,
        }}
      >
        <Skeleton
          variant="rectangular"
          sx={{
            width: { xs: 200, sm: 230, md: 260 },
            height: { xs: 290, sm: 336, md: 380 },
            borderRadius: '18px',
            ...SKEL,
          }}
        />
        {/* "Your reading" panel: status tiles, cards and save */}
        <Box
          sx={{
            mt: 1.5,
            width: { xs: '100%', md: 320 },
            maxWidth: 440,
            display: 'flex',
            flexDirection: 'column',
            gap: 1.5,
          }}
        >
          <Block w={90} h={12} r="6px" tone={SKEL_PURPLE} />
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: 1,
            }}
          >
            {[0, 1, 2, 3].map((i) => (
              <Block
                key={`status-${i}`}
                w="100%"
                h={66}
                r="14px"
                tone={SKEL_PURPLE_SOFT}
              />
            ))}
          </Box>
          <Block w="100%" h={92} r="16px" tone={SKEL_PURPLE} />
          <Block w="100%" h={56} r="16px" tone={SKEL_PURPLE} />
          <Block w="100%" h={56} r="16px" tone={SKEL_PURPLE} />
          <Block w="100%" h={48} r="14px" tone={SKEL} />
        </Box>
      </Box>

      {/* Info */}
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          width: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: { xs: 'center', md: 'flex-start' },
        }}
      >
        <Block w={90} h={24} r="100px" tone={SKEL_PURPLE} mb={2} />
        <Block w={{ xs: '85%', md: '75%' }} h={40} tone={SKEL} mb={1.25} />
        <Block w={{ xs: '60%', md: '50%' }} h={40} tone={SKEL} mb={2.5} />
        <Block w={180} h={26} r="13px" mb={3} />
        <Box sx={{ display: 'flex', gap: 1.5, mb: 3, flexWrap: 'wrap' }}>
          <Block
            w={70}
            h={26}
            r="13px"
            tone={{ bgcolor: 'rgba(251,191,36,0.14)' }}
          />
          <Block w={100} h={26} r="13px" />
          <Block w={110} h={26} r="13px" tone={SKEL_PURPLE} />
        </Box>
        <Box
          sx={{
            width: '100%',
            height: '1px',
            background: 'rgba(255,255,255,0.06)',
            mb: 3,
          }}
        />
        {LINE_WIDTHS.map(([id, w]) => (
          <Block key={id} w={w} h={14} r="6px" mb={1.25} />
        ))}
        <Box
          sx={{
            mt: 4,
            width: '100%',
            display: 'flex',
            gap: 2,
            alignItems: 'center',
            p: 2,
            borderRadius: '16px',
            border: '1px solid rgba(255,255,255,0.06)',
            background: 'rgba(255,255,255,0.03)',
          }}
        >
          <Skeleton
            variant="circular"
            sx={{ width: 60, height: 60, flexShrink: 0, ...SKEL }}
          />
          <Box sx={{ flex: 1 }}>
            <Block w="45%" h={18} tone={SKEL} mb={1} />
            <Block w="90%" h={12} mb={0.75} />
            <Block w="70%" h={12} />
          </Box>
        </Box>
      </Box>
    </Box>
  </Box>
);

export default BookDetailsSkeleton;
