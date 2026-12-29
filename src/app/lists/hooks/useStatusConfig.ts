import { useTranslation } from '@/hooks/useTranslation';
import { EBookStatus } from '@gycoding/nebula';

export function useStatusConfig(): Record<
  string,
  { label: string; color: string; bg: string }
> {
  const { t } = useTranslation();
  return {
    [EBookStatus.READING]: {
      label: t('lists.status.reading'),
      color: '#818cf8',
      bg: 'rgba(129,140,248,0.8)',
    },
    [EBookStatus.READ]: {
      label: t('lists.status.read'),
      color: '#6ee7b7',
      bg: 'rgba(110,231,183,0.75)',
    },
    [EBookStatus.WANT_TO_READ]: {
      label: t('lists.status.want-to-read'),
      color: '#fbbf24',
      bg: 'rgba(251,191,36,0.7)',
    },
    [EBookStatus.RATE]: {
      label: t('lists.status.read'),
      color: '#6ee7b7',
      bg: 'rgba(110,231,183,0.75)',
    },
    NOT_FINISHED: {
      label: t('book.rating.status.notFinished'),
      color: '#f87171',
      bg: 'rgba(248,113,113,0.75)',
    },
  };
}
