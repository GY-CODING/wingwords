import { friendRepository } from '@/server/gy-books/friend.repository';
import { createGetHandler } from '@/server/http/routeHandler';

export const GET = createGetHandler(() =>
  friendRepository.listReceivedRequests()
);
