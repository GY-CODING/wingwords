import { Book } from '@gycoding/nebula';
import { bookRepository } from '@/server/gy-books/book.repository';
import { createGetHandler } from '@/server/http/routeHandler';

export const GET = createGetHandler<Book | null, { id: string }>(({ params }) =>
  bookRepository.get(params.id)
);
