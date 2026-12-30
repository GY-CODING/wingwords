/**
 * The app's own read routes. They double as SWR keys, so a key is always
 * a real URL and `mutate(API_ROUTES.x)` refreshes exactly what is shown.
 */
const encode = encodeURIComponent;

export const DEFAULT_LIBRARY_PAGE_SIZE = 200;
export const DEFAULT_FEED_PAGE_SIZE = 50;

export const API_ROUTES = {
  me: '/api/me',
  book: (bookId: string) => `/api/books/${encode(bookId)}`,
  profiles: (query: string) => `/api/profiles?query=${encode(query)}`,
  profile: (profileId: string) => `/api/profiles/${encode(profileId)}`,
  profileBooks: (
    profileId: string,
    page: number,
    size = DEFAULT_LIBRARY_PAGE_SIZE
  ) => `/api/profiles/${encode(profileId)}/books?page=${page}&size=${size}`,
  friends: '/api/friends',
  friendRequests: '/api/friends/requests',
  activityFeed: (page: number, size = DEFAULT_FEED_PAGE_SIZE) =>
    `/api/activity?page=${page}&size=${size}`,
  /** POST `{ reads }`: title and cover of the books of the feed. */
  activityLooks: '/api/activity/looks',
  lists: '/api/lists',
  list: (listId: string) => `/api/lists/${encode(listId)}`,
} as const;
