'use client';

import React, { useState } from 'react';
import { Box, Skeleton, SxProps } from '@mui/material';
import FullStarIcon from '@mui/icons-material/Star';
import StarHalfIcon from '@mui/icons-material/StarHalf';
import StarBorderIcon from '@mui/icons-material/StarBorder';
import { range } from '@/utils/functions/range';

interface RatingStarsProps {
  rating: number;
  onRatingChange?: (rating: number) => void;
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  isLoading?: boolean;
  sx?: SxProps;
}

const RatingStars: React.FC<RatingStarsProps> = ({
  rating,
  onRatingChange,
  size = 'medium',
  disabled = false,
  isLoading,
  sx,
}) => {
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  // Asegurar que rating siempre sea un número válido
  const validRating =
    typeof rating === 'number' && !Number.isNaN(rating) ? rating : 0;

  const handleMouseEnter = (value: number, event: React.MouseEvent) => {
    if (!disabled && onRatingChange) {
      const starElement = event.currentTarget as HTMLElement;
      const rect = starElement.getBoundingClientRect();
      const isLeftHalf = event.clientX - rect.left < rect.width / 2;
      setHoverRating(isLeftHalf ? value - 0.5 : value);
    }
  };

  const handleMouseLeave = () => {
    if (!disabled && onRatingChange) {
      setHoverRating(null);
    }
  };

  const handleClick = (value: number, event: React.MouseEvent) => {
    if (!disabled && onRatingChange) {
      const starElement = event.currentTarget as HTMLElement;
      const rect = starElement.getBoundingClientRect();
      const isLeftHalf = event.clientX - rect.left < rect.width / 2;
      const newRating = isLeftHalf ? value - 0.5 : value;
      onRatingChange(newRating);
    }
  };

  const getStarSize = () => {
    switch (size) {
      case 'small':
        return { width: 20, height: 20 };
      case 'large':
        return { width: 32, height: 32 };
      default:
        return { width: 24, height: 24 };
    }
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', gap: 0.5 }}>
        {range(5).map((index) => (
          <Skeleton
            key={index}
            variant="rounded"
            {...getStarSize()}
            sx={{
              bgcolor: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '4px',
            }}
          />
        ))}
      </Box>
    );
  }

  const displayRating = hoverRating ?? validRating;
  // Grey only while an editable rating is busy; shown-only ratings stay purple.
  const color = disabled && onRatingChange ? 'grey.400' : 'primary.main';
  const isEditable = !disabled && !!onRatingChange;
  const starSize = getStarSize();

  return (
    <Box sx={{ display: 'flex', gap: 0.5, ...sx }}>
      {[1, 2, 3, 4, 5].map((value) => {
        let StarIcon = StarBorderIcon;
        if (displayRating >= value) StarIcon = FullStarIcon;
        else if (displayRating >= value - 0.5) StarIcon = StarHalfIcon;

        return (
          <Box
            key={value}
            onMouseEnter={(e) => handleMouseEnter(value, e)}
            onMouseLeave={handleMouseLeave}
            onClick={(e) => handleClick(value, e)}
            sx={{
              cursor: isEditable ? 'pointer' : 'default',
            }}
          >
            <StarIcon sx={{ ...starSize, color }} />
          </Box>
        );
      })}
    </Box>
  );
};

export default RatingStars;
