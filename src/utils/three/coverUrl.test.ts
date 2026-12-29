import { coverTextureUrl, isAllowedCoverUrl } from './coverUrl';

describe('coverUrl', () => {
  it('accepts Hardcover and the default cover over https', () => {
    expect(
      isAllowedCoverUrl('https://assets.hardcover.app/edition/1/a.jpg')
    ).toBe(true);
    expect(isAllowedCoverUrl('https://cdn.hardcover.app/a.jpg')).toBe(true);
    expect(
      isAllowedCoverUrl('https://raw.githubusercontent.com/x/none.png')
    ).toBe(true);
  });

  it('rejects other hosts, http and garbage', () => {
    expect(isAllowedCoverUrl('https://evil.example.com/a.jpg')).toBe(false);
    expect(isAllowedCoverUrl('http://assets.hardcover.app/a.jpg')).toBe(false);
    expect(isAllowedCoverUrl('https://hardcover.app.evil.com/a.jpg')).toBe(
      false
    );
    expect(isAllowedCoverUrl('not a url')).toBe(false);
  });

  it('builds the proxied url or null', () => {
    expect(coverTextureUrl('https://assets.hardcover.app/a b.jpg')).toBe(
      '/api/hardcover/cover?url=https%3A%2F%2Fassets.hardcover.app%2Fa%20b.jpg'
    );
    expect(coverTextureUrl('https://evil.example.com/a.jpg')).toBeNull();
    expect(coverTextureUrl(undefined)).toBeNull();
    expect(coverTextureUrl('')).toBeNull();
  });
});
