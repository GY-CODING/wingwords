import { hardNavigate } from './hardNavigate';

describe('hardNavigate', () => {
  it('loads the URL in the window', () => {
    hardNavigate('#top');
    expect(window.location.hash).toBe('#top');
  });
});
