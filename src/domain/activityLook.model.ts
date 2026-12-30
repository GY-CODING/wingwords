/** A book as one reader has it: the edition they chose, or the default one. */
export interface ActivityLook {
  /** Null when the reader has not chosen an edition. */
  title: string | null;
  coverUrl: string | null;
}

export interface ReadBook {
  profileId: string;
  bookId: string;
}

/** Books asked for in one request. */
export const MAX_ACTIVITY_LOOKS = 200;

export const readBookKey = ({
  profileId,
  bookId,
}: Partial<ReadBook> & Pick<ReadBook, 'profileId'>) => `${profileId}:${bookId}`;
