import { EBookStatus, UserData } from '@gycoding/nebula';
import { EActivity } from '@/utils/constants/formatActivity';

/** What the user edits about a book. Missing fields keep their previous value. */
export interface RateBookInput {
  bookId: string;
  rating: number;
  status?: EBookStatus | string;
  startDate?: string;
  endDate?: string;
  progress?: number;
  review?: string;
  /** Missing: keep the previous one. `null`: back to the default edition. */
  editionId?: string | null;
}

export interface RatingActivity {
  type: EActivity;
  progress?: number;
  rating?: number;
}

/**
 * The API ignores null fields on update, so the default edition is stored as
 * an empty id (the UI reads an empty id as "no edition chosen").
 */
export const DEFAULT_EDITION_ID = '';

const MIN_RATING = 0;
const MAX_RATING = 5;
/** Progress is a 0..1 ratio for these statuses. */
const PROGRESS_BY_STATUS: Partial<Record<EBookStatus, number>> = {
  [EBookStatus.WANT_TO_READ]: 0,
  [EBookStatus.READ]: 1,
};
/** The UI calls "not finished" DNF; the API calls it NOT_FINISHED. */
const STATUS_ALIASES: Record<string, EBookStatus> = {
  DNF: EBookStatus.NOT_FINISHED,
};
const STATUS_ACTIVITY: Partial<Record<EBookStatus, EActivity>> = {
  [EBookStatus.WANT_TO_READ]: EActivity.BOOK_WANT_TO_READ,
  [EBookStatus.READING]: EActivity.BOOK_STARED_READING,
  [EBookStatus.READ]: EActivity.BOOK_READ,
};

export function normalizeStatus(status: string): EBookStatus {
  return STATUS_ALIASES[status] ?? (status as EBookStatus);
}

export function assertValidRating(rating: number): void {
  if (!Number.isFinite(rating) || rating < MIN_RATING || rating > MAX_RATING) {
    throw new Error(
      `Rating must be a number between ${MIN_RATING} and ${MAX_RATING}`
    );
  }
}

/** Reading data before the change (the profile id is not needed). */
export type PreviousReadingData = Partial<Omit<UserData, 'profileId'>>;

/** Full `userData` to send: the edited fields over the previous ones. */
export function buildUserDataUpdate(
  input: RateBookInput,
  previous?: PreviousReadingData
): Partial<UserData> {
  assertValidRating(input.rating);
  const status = normalizeStatus(
    input.status || previous?.status || EBookStatus.WANT_TO_READ
  );
  const editionId =
    input.editionId === null
      ? DEFAULT_EDITION_ID
      : input.editionId || previous?.editionId;

  return {
    status,
    rating: input.rating,
    startDate: input.startDate || previous?.startDate || '',
    endDate: input.endDate || previous?.endDate || '',
    review: input.review || previous?.review || '',
    progress:
      PROGRESS_BY_STATUS[status] ?? input.progress ?? previous?.progress ?? 0,
    ...(editionId !== undefined && { editionId }),
  };
}

/** Activities to publish after a rating change, comparing before and after. */
export function detectRatingActivities(
  previous: PreviousReadingData | undefined,
  updated: UserData
): RatingActivity[] {
  const activities: RatingActivity[] = [];

  const statusActivity = STATUS_ACTIVITY[updated.status];
  if (updated.status !== previous?.status && statusActivity) {
    activities.push({ type: statusActivity });
  }

  const progressChanged =
    updated.status === EBookStatus.READING &&
    typeof updated.progress === 'number' &&
    updated.progress !== previous?.progress;
  if (progressChanged) {
    activities.push({
      type: EActivity.BOOK_PROGRESS,
      progress: updated.progress,
    });
  }

  const ratingChanged =
    typeof updated.rating === 'number' &&
    updated.rating > 0 &&
    updated.rating !== previous?.rating;
  if (ratingChanged) {
    activities.push({ type: EActivity.BOOK_RATED, rating: updated.rating });
  }

  return activities;
}
