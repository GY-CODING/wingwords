import { profileRepository } from '@/server/gy-books/profile.repository';
import { ApiError } from '@/server/http/ApiError';
import { createGetHandler } from '@/server/http/routeHandler';

export const GET = createGetHandler(({ searchParams }) => {
  const query = searchParams.get('query')?.trim();
  if (!query) throw ApiError.invalidRequest('"query" is required');
  return profileRepository.search(query);
});
