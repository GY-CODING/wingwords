import {
  PROFILE_TABS,
  parseProfileTab,
  profileTabSearch,
  resolveProfileTab,
} from './profileTabs';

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

describe('parseProfileTab', () => {
  it('reads the tab and falls back to the library', () => {
    expect(parseProfileTab('2')).toBe(PROFILE_TABS.HALL_OF_FAME);
    expect(parseProfileTab(null)).toBe(PROFILE_TABS.LIBRARY);
    expect(parseProfileTab('9')).toBe(PROFILE_TABS.LIBRARY);
    expect(parseProfileTab('x')).toBe(PROFILE_TABS.LIBRARY);
  });
});

describe('profileTabSearch', () => {
  it('changes only the tab', () => {
    expect(profileTabSearch('?view=list&tab=1', PROFILE_TABS.STATS)).toBe(
      '?view=list&tab=3'
    );
  });

  it('drops the tab for the library', () => {
    expect(profileTabSearch('?tab=1', PROFILE_TABS.LIBRARY)).toBe('');
    expect(profileTabSearch('?tab=1&view=list', PROFILE_TABS.LIBRARY)).toBe(
      '?view=list'
    );
  });
});
