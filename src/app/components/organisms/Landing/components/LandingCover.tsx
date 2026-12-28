import { lora } from '@/utils/fonts/fonts';
import { Box, Typography } from '@mui/material';
import type { LandingBook } from '../landingBooks';

interface LandingCoverProps {
  book: LandingBook;
  url?: string;
  width:
    | number
    | string
    | Partial<Record<'xs' | 'sm' | 'md' | 'lg', number | string>>;
  /** Purple glow under the cover. */
  glow?: boolean;
}

/** A real cover once it loads; a drawn one (gradient + Lora title) until then. */
export const LandingCover = ({
  book,
  url,
  width,
  glow = true,
}: LandingCoverProps) => (
  <Box
    sx={{
      position: 'relative',
      width,
      aspectRatio: '2 / 3',
      flex: 'none',
      borderRadius: '10px',
      overflow: 'hidden',
      background: `linear-gradient(145deg, ${book.from}, ${book.to})`,
      boxShadow: glow
        ? '0 18px 40px -18px rgba(147, 51, 234, 0.55), 0 2px 6px rgba(0,0,0,0.5)'
        : '0 2px 6px rgba(0,0,0,0.5)',
      outline: '1px solid rgba(255,255,255,0.06)',
      outlineOffset: '-1px',
    }}
  >
    <Box
      sx={{
        position: 'absolute',
        inset: 0,
        p: '10%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <Typography
        sx={{
          fontFamily: lora.style.fontFamily,
          fontWeight: 700,
          color: '#fff',
          fontSize: 'clamp(9px, 1.1vw, 15px)',
          lineHeight: 1.15,
          textShadow: '0 1px 2px rgba(0,0,0,0.4)',
        }}
      >
        {book.title}
      </Typography>
      <Typography
        sx={{
          fontFamily: lora.style.fontFamily,
          color: 'rgba(255,255,255,0.8)',
          fontSize: 'clamp(7px, 0.8vw, 11px)',
        }}
      >
        {book.author}
      </Typography>
    </Box>
    {url && (
      <Box
        component="img"
        src={url}
        alt=""
        loading="lazy"
        decoding="async"
        onLoad={(e) => {
          (e.currentTarget as HTMLImageElement).style.opacity = '1';
        }}
        sx={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: 0,
          transition: 'opacity 0.5s ease-out',
        }}
      />
    )}
  </Box>
);
