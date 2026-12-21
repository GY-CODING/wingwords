import { EBookStatus, UserData } from '@gycoding/nebula';
import { EActivity } from '@/utils/constants/formatActivity';
import {
  assertValidRating,
  buildUserDataUpdate,
  DEFAULT_EDITION_ID,
  detectRatingActivities,
  normalizeStatus,
} from './bookRating.service';

const userData = (data: Record<string, unknown>) => data as unknown as UserData;

describe('normalizeStatus', () => {
  it.each([
    ['DNF', EBookStatus.NOT_FINISHED],
    [EBookStatus.READ, EBookStatus.READ],
  ])('maps %s to %s', (status, expected) => {
    expect(normalizeStatus(status)).toBe(expected);
  });
});

describe('assertValidRating', () => {
  it.each([0, 2.5, 5])('accepts %s', (rating) => {
    expect(() => assertValidRating(rating)).not.toThrow();
  });

  it.each([-1, 5.1, NaN, Infinity])('rejects %s', (rating) => {
    expect(() => assertValidRating(rating)).toThrow(
      'Rating must be a number between 0 and 5'
    );
  });
});

describe('buildUserDataUpdate', () => {
  const input = { bookId: '1', rating: 4 };

  it('defaults a new book to want to read', () => {
    expect(buildUserDataUpdate(input)).toEqual({
      status: EBookStatus.WANT_TO_READ,
      rating: 4,
      startDate: '',
      endDate: '',
      review: '',
      progress: 0,
    });
  });

  it('keeps the previous values the input does not edit', () => {
    expect(
      buildUserDataUpdate(input, {
        status: EBookStatus.READING,
        startDate: '2024-01-01',
        endDate: '2024-02-01',
        review: 'Nice',
        progress: 0.4,
        editionId: '77',
      })
    ).toEqual({
      status: EBookStatus.READING,
      rating: 4,
      startDate: '2024-01-01',
      endDate: '2024-02-01',
      review: 'Nice',
      progress: 0.4,
      editionId: '77',
    });
  });

  it('prefers the edited values over the previous ones', () => {
    expect(
      buildUserDataUpdate(
        {
          ...input,
          status: EBookStatus.READING,
          startDate: '2024-03-01',
          endDate: '2024-04-01',
          review: 'Better',
          progress: 0.9,
          editionId: '88',
        },
        { status: EBookStatus.READ, review: 'Old', editionId: '77' }
      )
    ).toMatchObject({
      status: EBookStatus.READING,
      startDate: '2024-03-01',
      endDate: '2024-04-01',
      review: 'Better',
      progress: 0.9,
      editionId: '88',
    });
  });

  it('keeps the previous edition when none is given', () => {
    expect(buildUserDataUpdate(input, { editionId: '77' })).toMatchObject({
      editionId: '77',
    });
  });

  it('goes back to the default edition with null (sent as an empty id)', () => {
    expect(
      buildUserDataUpdate({ ...input, editionId: null }, { editionId: '77' })
    ).toMatchObject({
      editionId: DEFAULT_EDITION_ID,
    });
  });

  it.each([
    [EBookStatus.WANT_TO_READ, 0],
    [EBookStatus.READ, 1],
  ])('forces the progress of %s to %s', (status, progress) => {
    expect(
      buildUserDataUpdate({ ...input, status, progress: 0.5 }).progress
    ).toBe(progress);
  });

  it('turns the DNF alias into NOT_FINISHED', () => {
    expect(buildUserDataUpdate({ ...input, status: 'DNF' }).status).toBe(
      EBookStatus.NOT_FINISHED
    );
  });

  it('rejects an invalid rating', () => {
    expect(() => buildUserDataUpdate({ ...input, rating: 9 })).toThrow();
  });
});

describe('detectRatingActivities', () => {
  it.each([
    [EBookStatus.WANT_TO_READ, EActivity.BOOK_WANT_TO_READ],
    [EBookStatus.READING, EActivity.BOOK_STARED_READING],
    [EBookStatus.READ, EActivity.BOOK_READ],
  ])('publishes an activity when the status becomes %s', (status, type) => {
    expect(
      detectRatingActivities(undefined, userData({ status, progress: 1 }))
    ).toContainEqual({ type });
  });

  it('publishes nothing for an unchanged status without other changes', () => {
    const data = userData({ status: EBookStatus.READ, rating: 0 });
    expect(detectRatingActivities(data, data)).toEqual([]);
  });

  it('has no activity for statuses without one', () => {
    expect(
      detectRatingActivities(
        undefined,
        userData({ status: EBookStatus.NOT_FINISHED })
      )
    ).toEqual([]);
  });

  it('publishes progress only while reading and when it changed', () => {
    const reading = userData({ status: EBookStatus.READING, progress: 0.5 });
    expect(
      detectRatingActivities(
        { status: EBookStatus.READING, progress: 0.2 },
        reading
      )
    ).toEqual([{ type: EActivity.BOOK_PROGRESS, progress: 0.5 }]);
    expect(
      detectRatingActivities(
        { status: EBookStatus.READING, progress: 0.5 },
        reading
      )
    ).toEqual([]);
  });

  it('publishes a rating when it is positive and changed', () => {
    const rated = userData({ status: EBookStatus.READ, rating: 4 });
    expect(
      detectRatingActivities({ status: EBookStatus.READ, rating: 3 }, rated)
    ).toEqual([{ type: EActivity.BOOK_RATED, rating: 4 }]);
    expect(
      detectRatingActivities({ status: EBookStatus.READ, rating: 4 }, rated)
    ).toEqual([]);
  });

  it('combines the activities in order', () => {
    expect(
      detectRatingActivities(
        undefined,
        userData({ status: EBookStatus.READING, progress: 0.3, rating: 5 })
      ).map((a) => a.type)
    ).toEqual([
      EActivity.BOOK_STARED_READING,
      EActivity.BOOK_PROGRESS,
      EActivity.BOOK_RATED,
    ]);
  });
});
