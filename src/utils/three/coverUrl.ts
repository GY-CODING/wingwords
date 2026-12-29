const COVER_HOSTS = new Set([
  'assets.hardcover.app',
  'raw.githubusercontent.com',
]);

export function isAllowedCoverUrl(raw: string): boolean {
  try {
    const url = new URL(raw);
    return (
      url.protocol === 'https:' &&
      (COVER_HOSTS.has(url.hostname) || url.hostname.endsWith('.hardcover.app'))
    );
  } catch {
    return false;
  }
}

/** WebGL needs CORS on every texture, so covers go through our own origin. */
export function coverTextureUrl(raw?: string | null): string | null {
  if (!raw || !isAllowedCoverUrl(raw)) return null;
  return `/api/hardcover/cover?url=${encodeURIComponent(raw)}`;
}
