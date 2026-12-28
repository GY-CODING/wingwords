import { Profile } from '@gycoding/nebula';
import { profileRepository } from '@/server/gy-books/profile.repository';
import { createGetHandler } from '@/server/http/routeHandler';

export const GET = createGetHandler<Profile, { id: string }>(({ params }) =>
  profileRepository.get(params.id)
);
