import type { UserProfileBook } from '@/domain/user.model';
import { toSceneBook } from '@/utils/three/sceneBooks';
import { EBookStatus } from '@gycoding/nebula';

const STATUS_LABEL: Record<string, string> = {
  [EBookStatus.WANT_TO_READ]: 'book.rating.status.wantToRead',
  [EBookStatus.READING]: 'book.rating.status.reading',
  [EBookStatus.READ]: 'book.rating.status.read',
  [EBookStatus.RATE]: 'book.rating.status.read',
  NOT_FINISHED: 'book.rating.status.notFinished',
  DNF: 'book.rating.status.notFinished',
};

/** What a library view says about a book, whatever the edition chosen. */
export function bookFacts(book: UserProfileBook) {
  const scene = toSceneBook(book);
  const status = book.userData?.status as string | undefined;
  const reading = status === EBookStatus.READING;
  return {
    ...scene,
    statusLabel: STATUS_LABEL[status ?? ''] ?? null,
    reading,
    percent: reading ? Math.floor(scene.progress * 100) : null,
    series: book.series?.[0]?.name ?? null,
    review: book.userData?.review?.trim() || null,
    startDate: book.userData?.startDate ?? null,
    endDate: book.userData?.endDate ?? null,
  };
}
export type BookFacts = ReturnType<typeof bookFacts>;
