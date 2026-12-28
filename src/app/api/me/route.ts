import { profileRepository } from '@/server/gy-books/profile.repository';
import { createGetHandler } from '@/server/http/routeHandler';

export const GET = createGetHandler(() => profileRepository.getOwn());
