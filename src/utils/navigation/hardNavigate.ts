/**
 * Full page load, for routes the Next router can't handle (Auth0's
 * `/auth/logout`). Its own module so tests can mock it: jsdom won't let them
 * replace `window.location`.
 */
export function hardNavigate(url: string): void {
  globalThis.location.assign(url);
}
