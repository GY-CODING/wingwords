import { BookListItem } from '@/domain/list.model';
import { EBookStatus } from '@gycoding/nebula';

export interface EnrichedItem extends BookListItem {
  title: string;
  coverUrl: string;
  authorName: string;
  seriesName: string | null;
  status: EBookStatus | null;
  isEnriching: boolean;
}
