import HardcoverBook from '@/domain/HardcoverBook';
import { getReadingProgress } from '@/utils/functions/getReadingProgress';
import { getBookDisplayData } from '@/hooks/useBookDisplay';
import { DEFAULT_COVER_IMAGE } from '@/utils/constants/constants';
import { coverTextureUrl } from './coverUrl';
import { parseHex } from './color';

export interface SceneBook {
  id: string;
  title: string;
  author: string;
  color: string;
  coverUrl: string | null;
  imageUrl: string;
  pageCount: number;
  pagesRead: number;
  /** 0..1 */
  progress: number;
  status: string;
  rating: number;
  averageRating: number;
}

export function toSceneBook(book: HardcoverBook): SceneBook {
  const display = getBookDisplayData(book);
  if (!display) throw new Error('toSceneBook needs a book');
  const { pageCount, coverUrl } = display;
  const { pagesRead, progressPercentage } = getReadingProgress(
    display.progress,
    pageCount
  );
  const realCover = coverUrl === DEFAULT_COVER_IMAGE ? null : coverUrl;
  return {
    id: book.id,
    title: display.title,
    author: display.author,
    color: parseHex(
      display.selectedEdition?.cached_image?.color ?? book.cover?.color
    ),
    coverUrl: coverTextureUrl(realCover),
    imageUrl: realCover ?? '',
    pageCount,
    pagesRead,
    progress: progressPercentage / 100,
    status: display.status,
    rating: display.rating,
    averageRating: book.averageRating ?? 0,
  };
}

/** Ids to light up on the shelf, or null when the filters let every book through. */
export function shelfHighlight(
  all: HardcoverBook[],
  filtered: HardcoverBook[]
): Set<string> | null {
  if (filtered.length === all.length) return null;
  return new Set(filtered.map((b) => b.id));
}
