import { BOOKS_ENDPOINTS } from './endpoints';

describe('BOOKS_ENDPOINTS', () => {
  it('keeps the static paths', () => {
    expect(BOOKS_ENDPOINTS).toMatchObject({
      profiles: '/profiles',
      ownProfile: '/profiles/me',
      friends: '/friends',
      activity: '/activity',
      lists: '/lists',
    });
  });

  it('builds and encodes the dynamic paths', () => {
    expect(BOOKS_ENDPOINTS.book('a/b')).toBe('/a%2Fb');
    expect(BOOKS_ENDPOINTS.publicBook('1')).toBe('/1/public');
    expect(BOOKS_ENDPOINTS.library('auth0|1')).toBe('/auth0%7C1/list');
    expect(BOOKS_ENDPOINTS.profile('p 1')).toBe('/profiles/p%201');
    expect(BOOKS_ENDPOINTS.hallOfFameBookById('9')).toBe(
      '/profiles/halloffame/book/9'
    );
    expect(BOOKS_ENDPOINTS.friend('f1')).toBe('/friends/f1');
    expect(BOOKS_ENDPOINTS.list('l1')).toBe('/lists/l1');
    expect(BOOKS_ENDPOINTS.listBooks('l1')).toBe('/lists/l1/books');
    expect(BOOKS_ENDPOINTS.listBook('l/1', 'b 2')).toBe(
      '/lists/l%2F1/books/b%202'
    );
  });
});
