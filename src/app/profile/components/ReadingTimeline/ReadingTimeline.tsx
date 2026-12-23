/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';
import { useTranslation } from '@/hooks/useTranslation';
import type HardcoverBook from '@/domain/HardcoverBook';
import type { UserProfileBook } from '@/domain/user.model';
import { DEFAULT_COVER_IMAGE } from '@/utils/constants/constants';
import { SummaryPills, SUMMARY_COLORS } from '../SummaryPills/SummaryPills';
import { lora } from '@/utils/fonts/fonts';
import { EBookStatus } from '@gycoding/nebula';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import { Box, Chip, Paper, Typography } from '@mui/material';
import { AnimatePresence, motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import React, { useMemo, useState } from 'react';

interface ReadingTimelineProps {
  books: UserProfileBook[];
}

interface TimelineBook extends UserProfileBook {
  startDate: Date | null;
  endDate: Date | null;
  duration: number;
  pagesPerDay: number;
  displayData: {
    title: string;
    author: string;
    coverUrl: string;
    pageCount: number;
  };
}

const MotionBox = motion(Box);
const MotionPaper = motion(Paper);

export const ReadingTimeline: React.FC<ReadingTimelineProps> = ({ books }) => {
  const router = useRouter();
  const { t, locale } = useTranslation();
  const [hoveredBookId, setHoveredBookId] = useState<string | null>(null);

  // Procesar libros y calcular datos
  const timelineBooks = useMemo(() => {
    const readAndReading = books.filter(
      (book) =>
        book.userData?.status === EBookStatus.READ ||
        book.userData?.status === EBookStatus.READING
    );

    return readAndReading
      .map((book): TimelineBook | null => {
        const startDate = book.userData?.startDate
          ? new Date(book.userData.startDate)
          : null;
        const endDate =
          book.userData?.status === EBookStatus.READING
            ? new Date()
            : book.userData?.endDate
              ? new Date(book.userData.endDate)
              : null;

        if (!startDate) return null;

        // Started and finished the same day counts as one day, as on iOS.
        const duration = endDate
          ? Math.max(
              Math.ceil(
                (endDate.getTime() - startDate.getTime()) /
                  (1000 * 60 * 60 * 24)
              ),
              1
            )
          : 0;

        // Obtener datos del hook useBookDisplay con el pageCount correcto de la edición
        const bookAsHardcover = book as HardcoverBook;
        const displayData = {
          title: bookAsHardcover.title || 'Unknown Title',
          author:
            bookAsHardcover.author?.name ||
            (book as any).authors?.[0] ||
            'Unknown Author',
          coverUrl:
            bookAsHardcover.cover?.url ||
            (book as any).cover_url ||
            DEFAULT_COVER_IMAGE,
          pageCount: bookAsHardcover.pageCount || (book as any).pages || 0,
        };

        // Si tiene edición seleccionada, obtener datos de ella
        if (bookAsHardcover.userData?.editionId && bookAsHardcover.editions) {
          const selectedEdition = bookAsHardcover.editions.find(
            (ed) => String(ed.id) === bookAsHardcover.userData?.editionId
          );
          if (selectedEdition) {
            displayData.title = selectedEdition.title || displayData.title;
            displayData.coverUrl =
              selectedEdition.cached_image?.url || displayData.coverUrl;
            displayData.pageCount =
              selectedEdition.pages || displayData.pageCount;
          }
        }

        const pagesPerDay =
          duration > 0 &&
          displayData.pageCount > 0 &&
          book.userData?.status !== EBookStatus.NOT_FINISHED
            ? Math.max(Math.floor(displayData.pageCount / duration), 1)
            : 0;

        return {
          ...book,
          startDate,
          endDate,
          duration,
          pagesPerDay,
          displayData,
        };
      })
      .filter((book): book is TimelineBook => book !== null)
      .sort((a, b) => a.startDate!.getTime() - b.startDate!.getTime());
  }, [books]);

  const withPages = timelineBooks.filter((b) => b.pagesPerDay > 0);
  const summaryPills = [
    {
      key: 'finished',
      color: SUMMARY_COLORS.finished,
      value: timelineBooks.filter(
        (b) => b.userData?.status === EBookStatus.READ
      ).length,
      label: t('profile.calendar.stats.finished'),
    },
    {
      key: 'reading',
      color: SUMMARY_COLORS.reading,
      value: timelineBooks.filter(
        (b) => b.userData?.status === EBookStatus.READING
      ).length,
      label: t('profile.calendar.stats.reading'),
    },
    {
      key: 'pages',
      color: SUMMARY_COLORS.pages,
      value: withPages.length
        ? Math.round(
            withPages.reduce((sum, b) => sum + b.pagesPerDay, 0) /
              withPages.length
          )
        : 0,
      label: t('profile.timeline.stats.pagesPerDay'),
    },
  ].filter((p) => p.value !== 0);

  const formatDate = (date: Date | null) => {
    if (!date) return '';
    return date.toLocaleDateString(locale, {
      month: 'short',
      year: 'numeric',
    });
  };

  const formatDateRange = (start: Date | null, end: Date | null) => {
    if (!start) return '';
    if (!end) return `${formatDate(start)} - ${t('profile.timeline.now')}`;
    return `${formatDate(start)} - ${formatDate(end)}`;
  };

  if (timelineBooks.length === 0) {
    return (
      <MotionBox
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          py: 8,
          gap: 2,
        }}
      >
        <Box
          sx={{
            width: 120,
            height: 120,
            borderRadius: '50%',
            background:
              'linear-gradient(135deg, rgba(147, 51, 234, 0.15) 0%, rgba(168, 85, 247, 0.1) 100%)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 2,
          }}
        >
          <CalendarTodayIcon sx={{ fontSize: 60, color: '#a855f7' }} />
        </Box>
        <Typography
          sx={{
            color: '#fff',
            fontFamily: lora.style.fontFamily,
            fontSize: 24,
            fontWeight: 'bold',
            textAlign: 'center',
          }}
        >
          {t('profile.timeline.empty.title')}
        </Typography>
        <Typography
          sx={{
            color: 'rgba(255, 255, 255, 0.6)',
            fontFamily: lora.style.fontFamily,
            fontSize: 16,
            textAlign: 'center',
            maxWidth: 400,
          }}
        >
          {t('profile.timeline.empty.subtitle')}
        </Typography>
      </MotionBox>
    );
  }

  return (
    <Box
      sx={{
        width: '100%',
        position: 'relative',
        py: { xs: 4, md: 2 },
        px: 2,
      }}
    >
      {/* Header con stats: en pantallas anchas las píldoras van a la derecha del título
          para que la cronología empiece más arriba y quepa en un portátil. */}
      <MotionBox
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        sx={{
          mb: { xs: 3, md: 1 },
          textAlign: 'left',
          display: 'flex',
          flexDirection: { xs: 'column', md: 'row' },
          alignItems: { xs: 'stretch', md: 'flex-end' },
          justifyContent: 'space-between',
          gap: { xs: 2, md: 3 },
        }}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              color: '#fff',
              fontFamily: lora.style.fontFamily,
              fontSize: { xs: 24, md: 30 },
              fontWeight: 'bold',
              mb: 0.5,
            }}
          >
            {t('profile.timeline.title')}
          </Typography>
          <Typography
            sx={{
              color: 'rgba(255, 255, 255, 0.55)',
              fontFamily: lora.style.fontFamily,
              fontSize: 15,
            }}
          >
            {t('profile.timeline.subtitle', { count: timelineBooks.length })}
          </Typography>
        </Box>

        <SummaryPills
          pills={summaryPills}
          justify={{ xs: 'flex-start', md: 'flex-end' }}
        />
      </MotionBox>

      {/* Timeline Container con scroll horizontal */}
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          overflowX: 'auto',
          overflowY: 'visible',
          pb: 3,
          '&::-webkit-scrollbar': {
            height: 8,
          },
          '&::-webkit-scrollbar-track': {
            background: 'rgba(255, 255, 255, 0.02)',
            borderRadius: 10,
          },
          '&::-webkit-scrollbar-thumb': {
            background: 'rgba(255, 255, 255, 0.08)',
            borderRadius: 10,
            '&:hover': {
              background: 'rgba(255, 255, 255, 0.12)',
            },
          },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            position: 'relative',
            minWidth: 'max-content',
            px: 2,
            py: { xs: 4, md: 3 },
          }}
        >
          {/* Línea temporal curva / river */}
          <svg
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'none',
              zIndex: 0,
            }}
          >
            <defs>
              <linearGradient
                id="timelineGradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="#9333ea" stopOpacity="0.6" />
                <stop offset="50%" stopColor="#a855f7" stopOpacity="0.6" />
                <stop offset="100%" stopColor="#7e22ce" stopOpacity="0.6" />
              </linearGradient>
            </defs>
            <path
              d={`M 0,120 ${timelineBooks
                .map((_, i) => {
                  const x = 80 + i * 200;
                  const y = 120 + Math.sin(i * 0.5) * 20;
                  return `Q ${x - 50},${y} ${x},${y}`;
                })
                .join(' ')}`}
              stroke="url(#timelineGradient)"
              strokeWidth="3"
              fill="none"
              strokeLinecap="round"
            />
          </svg>

          {/* Libros en timeline */}
          <AnimatePresence>
            {timelineBooks.map((book, index) => {
              const isReading = book.userData?.status === EBookStatus.READING;
              const isHovered = hoveredBookId === book.id;
              const yOffset = Math.sin(index * 0.5) * 20;

              return (
                <MotionBox
                  key={book.id}
                  // Sin cascada al cargar (con 30 libros eran 1,5 s)
                  initial={false}
                  animate={{
                    opacity: 1,
                    y: yOffset,
                    scale: 1,
                  }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  onHoverStart={() => setHoveredBookId(book.id)}
                  onHoverEnd={() => setHoveredBookId(null)}
                  onClick={() => router.push(`/books/${book.id}`)}
                  sx={{
                    position: 'relative',
                    minWidth: 180,
                    maxWidth: 180,
                    mr: index < timelineBooks.length - 1 ? 2.5 : 0,
                    cursor: 'pointer',
                    zIndex: isHovered ? 10 : 1,
                  }}
                >
                  {/* Card del libro - más compacta */}
                  <MotionPaper
                    elevation={isHovered ? 16 : 4}
                    sx={{
                      p: 1.5,
                      background: 'rgba(255, 255, 255, 0.03)',
                      backdropFilter: 'blur(12px)',
                      border: isHovered
                        ? '1.5px solid rgba(255, 255, 255, 0.1)'
                        : '1px solid rgba(255, 255, 255, 0.06)',
                      borderRadius: '16px',
                      boxShadow: isHovered
                        ? '0 8px 24px rgba(0, 0, 0, 0.3)'
                        : '0 2px 8px rgba(0, 0, 0, 0.2)',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    }}
                  >
                    {/* Portada más pequeña */}
                    <Box
                      sx={{
                        position: 'relative',
                        width: '100%',
                        aspectRatio: '2/3',
                        borderRadius: '10px',
                        overflow: 'hidden',
                        mb: 1.5,
                        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.4)',
                      }}
                    >
                      <Box
                        component="img"
                        src={book.displayData.coverUrl}
                        alt={book.displayData.title}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.src = DEFAULT_COVER_IMAGE;
                        }}
                        sx={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          transition: 'transform 0.4s ease',
                          transform: isHovered ? 'scale(1.05)' : 'scale(1)',
                        }}
                      />
                      {/* Indicador de estado en la esquina */}
                      <Box
                        sx={{
                          position: 'absolute',
                          top: 6,
                          right: 6,
                          width: 9,
                          height: 9,
                          borderRadius: '50%',
                          background: isReading ? '#60a5fa' : '#34d399',
                          boxShadow: isReading
                            ? '0 0 6px rgba(96, 165, 250, 0.6)'
                            : '0 0 6px rgba(52, 211, 153, 0.5)',
                          border: '1.5px solid rgba(0,0,0,0.5)',
                          ...(isReading && {
                            animation: 'pulse 2s ease-in-out infinite',
                            '@keyframes pulse': {
                              '0%, 100%': { opacity: 1 },
                              '50%': { opacity: 0.4 },
                            },
                          }),
                        }}
                      />
                    </Box>

                    {/* Título compacto */}
                    <Typography
                      sx={{
                        color: '#fff',
                        fontFamily: lora.style.fontFamily,
                        fontSize: 13,
                        fontWeight: 600,
                        lineHeight: 1.2,
                        display: '-webkit-box',
                        overflow: 'hidden',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        textOverflow: 'ellipsis',
                        minHeight: 32,
                        mb: 0.5,
                      }}
                    >
                      {book.displayData.title}
                    </Typography>

                    {/* Autor compacto */}
                    <Typography
                      sx={{
                        color: 'rgba(255, 255, 255, 0.6)',
                        fontFamily: lora.style.fontFamily,
                        fontSize: 11,
                        mb: 1,
                        display: '-webkit-box',
                        overflow: 'hidden',
                        WebkitLineClamp: 1,
                        WebkitBoxOrient: 'vertical',
                      }}
                    >
                      {book.displayData.author}
                    </Typography>

                    {/* Fecha compacta */}
                    <Typography
                      sx={{
                        color: 'rgba(255, 255, 255, 0.5)',
                        fontFamily: lora.style.fontFamily,
                        fontSize: 10,
                        mb: 1,
                      }}
                    >
                      {formatDateRange(book.startDate, book.endDate)}
                    </Typography>

                    {/* Stats compactos */}
                    <Box
                      sx={{
                        display: 'flex',
                        gap: 0.5,
                        flexWrap: 'wrap',
                      }}
                    >
                      {book.endDate && (
                        <Chip
                          label={`${book.duration}d`}
                          size="small"
                          sx={{
                            height: 20,
                            fontSize: 10,
                            background: isReading
                              ? 'rgba(96, 165, 250, 0.12)'
                              : 'rgba(52, 211, 153, 0.12)',
                            color: isReading ? '#60a5fa' : '#34d399',
                            border: isReading
                              ? '1px solid rgba(96, 165, 250, 0.2)'
                              : '1px solid rgba(52, 211, 153, 0.2)',
                            fontFamily: lora.style.fontFamily,
                            '& .MuiChip-label': { px: 1 },
                          }}
                        />
                      )}
                      {book.pagesPerDay > 0 && (
                        <Chip
                          label={`${book.pagesPerDay} p/d`}
                          size="small"
                          sx={{
                            height: 20,
                            fontSize: 10,
                            background: 'rgba(245, 158, 11, 0.12)',
                            color: '#f59e0b',
                            border: '1px solid rgba(245, 158, 11, 0.2)',
                            fontFamily: lora.style.fontFamily,
                            '& .MuiChip-label': { px: 1 },
                          }}
                        />
                      )}
                    </Box>
                  </MotionPaper>
                </MotionBox>
              );
            })}
          </AnimatePresence>
        </Box>
      </Box>
    </Box>
  );
};
