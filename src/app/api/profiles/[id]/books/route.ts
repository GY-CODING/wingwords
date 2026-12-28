import { Book } from '@gycoding/nebula';
import { DEFAULT_LIBRARY_PAGE_SIZE } from '@/lib/apiRoutes';
import { bookRepository } from '@/server/gy-books/book.repository';
import { createGetHandler, readIntParam } from '@/server/http/routeHandler';

export const GET = createGetHandler<Book[], { id: string }>(
  ({ params, searchParams }) =>
    bookRepository.listByProfile(params.id, {
      page: readIntParam(searchParams, 'page', 0),
      size: readIntParam(searchParams, 'size', DEFAULT_LIBRARY_PAGE_SIZE),
    })
);
