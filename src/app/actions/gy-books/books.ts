'use server';

import { Book, UserData } from '@gycoding/nebula';
import { BookHelpers } from '@/domain/HardcoverBook';
import fetchBookById from '@/app/actions/book/fetchBookById';
import { activityRepository } from '@/server/gy-books/activity.repository';
import { bookRepository } from '@/server/gy-books/book.repository';
import {
  buildUserDataUpdate,
  detectRatingActivities,
  PreviousReadingData,
  RateBookInput,
} from '@/service/bookRating.service';
import formatActivity from '@/utils/constants/formatActivity';
import { logger } from '@/utils/logger';

interface RateBookOptions {
  /** Shown in the activity messages. */
  username: string;
  /** Reading data before the change, to keep untouched fields and detect activities. */
  previous?: PreviousReadingData;
}

/** Activities are a side effect: a failure must not undo the rating. */
async function publishRatingActivities(
  bookId: string,
  username: string,
  previous: PreviousReadingData | undefined,
  updated: UserData
): Promise<void> {
  const activities = detectRatingActivities(previous, updated);
  if (activities.length === 0 || !username) return;

  try {
    const found = await fetchBookById(bookId);
    // Named as the edition they read, not as the default one.
    const book = {
      ...found,
      title: BookHelpers.getDisplayTitle({ ...found, userData: updated }),
    };
    await Promise.all(
      activities.map(({ type, progress, rating }) =>
        activityRepository.create(
          formatActivity(type, username, book, progress, rating)
        )
      )
    );
    logger.info('Rating activities published', {
      additionalData: { bookId, types: activities.map((a) => a.type) },
    });
  } catch (error) {
    logger.warn('Rating activities could not be published', {
      additionalData: { bookId, error: String(error) },
    });
  }
}

export async function rateBook(
  input: RateBookInput,
  { username, previous }: RateBookOptions
): Promise<Book> {
  // What the back has now, not what the client remembers: a stale cache (another
  // tab, the iOS app, an earlier save) made "finished reading" publish twice.
  const before = (await readStoredUserData(input.bookId)) ?? previous;
  const book = await bookRepository.updateUserData(
    input.bookId,
    buildUserDataUpdate(input, before)
  );
  if (book.userData) {
    await publishRatingActivities(
      input.bookId,
      username,
      before,
      book.userData
    );
  }
  return book;
}

async function readStoredUserData(
  bookId: string
): Promise<PreviousReadingData | undefined> {
  try {
    return (await bookRepository.get(bookId))?.userData ?? undefined;
  } catch (error) {
    logger.warn('Stored reading data could not be read before saving', {
      additionalData: { bookId, error: String(error) },
    });
    return undefined;
  }
}

export async function removeBook(bookId: string): Promise<void> {
  await bookRepository.remove(bookId);
}
