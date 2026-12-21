import { listRepository } from '@/server/gy-books/list.repository';
import { createGetHandler } from '@/server/http/routeHandler';

export const GET = createGetHandler(() => listRepository.listOwn());
