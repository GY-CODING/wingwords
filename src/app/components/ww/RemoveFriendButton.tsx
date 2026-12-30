'use client';

import { LibraryIcon } from '@/app/profile/components/Library/icons';
import { useTranslation } from '@/hooks/useTranslation';
import React, { useState } from 'react';
import { WwButton } from './WwButton';
import { WW } from './tokens';

interface RemoveFriendButtonProps {
  name: string;
  onRemove: () => void;
  disabled?: boolean;
}

/** An icon alone is easy to press by mistake: the second press is the one that removes. */
export const RemoveFriendButton: React.FC<RemoveFriendButtonProps> = ({
  name,
  onRemove,
  disabled,
}) => {
  const { t } = useTranslation();
  const [asking, setAsking] = useState(false);
  const label = `${t('profile.tooltip.removeFriend')}: ${name}`;

  return (
    <span
      onBlur={() => setAsking(false)}
      onKeyDown={(e) => e.key === 'Escape' && setAsking(false)}
    >
      <WwButton
        variant="ghost"
        size="sm"
        disabled={disabled}
        ariaLabel={asking ? undefined : label}
        onClick={() => {
          if (asking) onRemove();
          setAsking(!asking);
        }}
        sx={{
          minWidth: 44,
          minHeight: 44,
          px: asking ? '14px' : 0,
          ...(asking && {
            color: WW.danger,
            background: WW.dangerTint,
            '&:hover': { color: WW.danger, background: WW.dangerTint },
          }),
        }}
      >
        {asking ? (
          t('community.friends.confirmRemove')
        ) : (
          <LibraryIcon name="removeFriend" size={22} />
        )}
      </WwButton>
    </span>
  );
};
