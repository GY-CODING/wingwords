import { EBookStatus } from '@gycoding/nebula';
import { readingEndDate, readingStartDate } from './readingDates';

describe('readingDates', () => {
  it('reads the start date when there is one', () => {
    expect(readingStartDate({ startDate: '2026-01-02' })).toEqual(
      new Date('2026-01-02')
    );
    expect(readingStartDate(undefined)).toBeNull();
  });

  it('ends today while reading', () => {
    jest.useFakeTimers().setSystemTime(new Date('2026-12-29'));
    expect(
      readingEndDate({ status: EBookStatus.READING, endDate: '2026-01-01' })
    ).toEqual(new Date('2026-12-29'));
    jest.useRealTimers();
  });

  it('uses the saved end date otherwise', () => {
    expect(
      readingEndDate({ status: EBookStatus.READ, endDate: '2026-03-04' })
    ).toEqual(new Date('2026-03-04'));
    expect(readingEndDate({ status: EBookStatus.READ })).toBeNull();
    expect(readingEndDate(null)).toBeNull();
  });
});
