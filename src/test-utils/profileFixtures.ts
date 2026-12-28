import { Activity, EListVisibility, Profile } from '@gycoding/nebula';

export const makeActivity = (overrides: Partial<Activity> = {}): Activity => ({
  id: 'activity-1',
  message: '[123] Ana has finished reading "Dune" by Frank Herbert.',
  profileId: 'profile-1',
  likes: [],
  date: '2026-11-01T10:00:00.000Z',
  ...overrides,
});

export const makeProfile = (overrides: Partial<Profile> = {}): Profile => ({
  id: 'profile-1',
  username: 'ana',
  phoneNumber: '+34 600000000',
  picture: 'https://img.test/ana.png',
  email: 'ana@test.dev',
  biography: 'Reader',
  hallOfFame: { books: ['123'], quote: 'So it goes' },
  activity: [makeActivity()],
  isFriend: true,
  lists: [
    {
      id: 'list-1',
      name: 'Dune saga',
      visibility: EListVisibility.PUBLIC,
      order: 0,
      books: [{ bookId: '123', order: 0 }],
    },
  ],
  ...overrides,
});
