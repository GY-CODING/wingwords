import { BookList } from '@gycoding/nebula';
import { listRepository } from '@/server/gy-books/list.repository';
import { createGetHandler } from '@/server/http/routeHandler';

export const GET = createGetHandler<BookList, { id: string }>(({ params }) =>
  listRepository.get(params.id)
);
