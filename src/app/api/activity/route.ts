import { Activity } from '@gycoding/nebula';
import { DEFAULT_FEED_PAGE_SIZE } from '@/lib/apiRoutes';
import { Page } from '@/lib/http/page';
import { activityRepository } from '@/server/gy-books/activity.repository';
import { createGetHandler, readIntParam } from '@/server/http/routeHandler';

export const GET = createGetHandler<Page<Activity>>(({ searchParams }) =>
  activityRepository.listFeed({
    page: readIntParam(searchParams, 'page', 0),
    size: readIntParam(searchParams, 'size', DEFAULT_FEED_PAGE_SIZE),
  })
);
