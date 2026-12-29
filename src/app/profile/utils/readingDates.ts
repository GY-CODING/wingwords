import { EBookStatus } from '@gycoding/nebula';

interface ReadingDatesSource {
  status?: EBookStatus | string | null;
  startDate?: string | null;
  endDate?: string | null;
}

/** When the reading started, if the reader saved it. */
export const readingStartDate = (userData?: ReadingDatesSource | null) =>
  userData?.startDate ? new Date(userData.startDate) : null;

/** A book still being read runs until today. */
export function readingEndDate(userData?: ReadingDatesSource | null) {
  if (userData?.status === EBookStatus.READING) return new Date();
  return userData?.endDate ? new Date(userData.endDate) : null;
}
