'use server';

import { Book, UserData } from '@gycoding/nebula';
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
    const book = await fetchBookById(bookId);
    await Promise.all(
      activities.map(({ type, progress, rating }) =>
        activityRepository.create(
          formatActivity(type, username, book, progress, rating)
        )
      )
    );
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
  const book = await bookRepository.updateUserData(
    input.bookId,
    buildUserDataUpdate(input, previous)
  );
  if (book.userData) {
    await publishRatingActivities(
      input.bookId,
      username,
      previous,
      book.userData
    );
  }
  return book;
}

export async function removeBook(bookId: string): Promise<void> {
  await bookRepository.remove(bookId);
}
