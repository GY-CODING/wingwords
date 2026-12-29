import type { UserProfileBook } from '@/domain/user.model';

/** Test double: a library book with only what the profile views read. */
export function readingBook(
  id: string,
  userData?: Record<string, unknown>,
  rest: Record<string, unknown> = {}
): UserProfileBook {
  return {
    id,
    title: `Book ${id}`,
    author: { id: 1, name: 'Ana', image: { url: '' }, biography: '' },
    cover: { url: `https://assets.hardcover.app/${id}.jpg`, color: '#112233' },
    pageCount: 300,
    series: [],
    description: '',
    averageRating: 4,
    userData,
    ...rest,
  } as unknown as UserProfileBook;
}
