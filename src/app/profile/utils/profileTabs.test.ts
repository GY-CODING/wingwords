import { PROFILE_TABS, profileTabHref, resolveProfileTab } from './profileTabs';

describe('resolveProfileTab', () => {
  it('moves the hidden Lists tab to the next tab', () => {
    expect(resolveProfileTab(PROFILE_TABS.LISTS, false)).toBe(
      PROFILE_TABS.HALL_OF_FAME
    );
  });

  it('keeps the Lists tab when it is shown', () => {
    expect(resolveProfileTab(PROFILE_TABS.LISTS, true)).toBe(
      PROFILE_TABS.LISTS
    );
  });

  it('never changes any other tab', () => {
    expect(resolveProfileTab(PROFILE_TABS.STATS, false)).toBe(
      PROFILE_TABS.STATS
    );
  });
});

describe('profileTabHref', () => {
  it('drops the query for the library tab', () => {
    expect(profileTabHref('/users/1', PROFILE_TABS.LIBRARY)).toBe('/users/1');
  });

  it('adds the tab query for any other tab', () => {
    expect(profileTabHref('/users/1', PROFILE_TABS.HALL_OF_FAME)).toBe(
      '/users/1?tab=2'
    );
  });
});
