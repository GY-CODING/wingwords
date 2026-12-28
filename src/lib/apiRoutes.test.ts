import {
  API_ROUTES,
  DEFAULT_FEED_PAGE_SIZE,
  DEFAULT_LIBRARY_PAGE_SIZE,
} from './apiRoutes';

describe('API_ROUTES', () => {
  it('exposes the static routes', () => {
    expect(API_ROUTES).toMatchObject({
      me: '/api/me',
      friends: '/api/friends',
      friendRequests: '/api/friends/requests',
      lists: '/api/lists',
    });
  });

  it('encodes the dynamic segments', () => {
    expect(API_ROUTES.book('a/b')).toBe('/api/books/a%2Fb');
    expect(API_ROUTES.profile('x y')).toBe('/api/profiles/x%20y');
    expect(API_ROUTES.list('l?1')).toBe('/api/lists/l%3F1');
    expect(API_ROUTES.profiles('dune & co')).toBe(
      '/api/profiles?query=dune%20%26%20co'
    );
  });

  it('uses the default page sizes', () => {
    expect(API_ROUTES.profileBooks('p1', 2)).toBe(
      `/api/profiles/p1/books?page=2&size=${DEFAULT_LIBRARY_PAGE_SIZE}`
    );
    expect(API_ROUTES.activityFeed(0)).toBe(
      `/api/activity?page=0&size=${DEFAULT_FEED_PAGE_SIZE}`
    );
  });

  it('accepts a custom page size', () => {
    expect(API_ROUTES.profileBooks('p1', 1, 10)).toContain('size=10');
    expect(API_ROUTES.activityFeed(1, 5)).toContain('size=5');
  });
});
