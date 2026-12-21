/**
 * GY Books paths, relative to `${GY_API}/books`.
 * Single place to change when the back renames a resource.
 * Reference: https://docs.gycoding.com/llms.txt
 */
const encode = encodeURIComponent;

export const BOOKS_ENDPOINTS = {
  book: (bookId: string) => `/${encode(bookId)}`,
  publicBook: (bookId: string) => `/${encode(bookId)}/public`,
  library: (profileId: string) => `/${encode(profileId)}/list`,

  profiles: '/profiles',
  profile: (profileId: string) => `/profiles/${encode(profileId)}`,
  /** Own profile, resolved by the back from the `Authorization` token. */
  ownProfile: '/profiles/me',
  biography: '/profiles/biography',
  hallOfFameBook: '/profiles/halloffame/book',
  hallOfFameBookById: (bookId: string) =>
    `/profiles/halloffame/book/${encode(bookId)}`,
  hallOfFameQuote: '/profiles/halloffame/quote',

  friends: '/friends',
  friend: (profileId: string) => `/friends/${encode(profileId)}`,
  friendRequests: '/friends/request',
  manageFriendRequest: '/friends/manage',

  activity: '/activity',

  lists: '/lists',
  list: (listId: string) => `/lists/${encode(listId)}`,
  listOrder: (listId: string) => `/lists/${encode(listId)}/order`,
  listBooks: (listId: string) => `/lists/${encode(listId)}/books`,
  listBook: (listId: string, bookId: string) =>
    `/lists/${encode(listId)}/books/${encode(bookId)}`,
} as const;
