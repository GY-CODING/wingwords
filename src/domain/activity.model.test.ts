import {
  ActivityType,
  cleanMessage,
  extractProgress,
  extractRating,
  extractReview,
  getActivityColor,
  getActivityIcon,
  getActivityType,
} from './activity.model';

const MESSAGES = {
  [ActivityType.STARTED]: 'Ana started reading Dune',
  [ActivityType.FINISHED]: 'Ana finished reading Dune',
  [ActivityType.RATED]: 'Ana has given a rating of 4.5 stars to Dune',
  [ActivityType.PROGRESS]: 'Ana made progress on Dune (42.8%)',
  [ActivityType.WANT_TO_READ]: 'Ana added Dune to want to read',
  [ActivityType.REVIEWED]: 'Ana wrote a review of Dune',
  [ActivityType.OTHER]: 'Ana did something else',
};

describe('getActivityType', () => {
  it.each(Object.entries(MESSAGES))('detects %s', (type, message) => {
    expect(getActivityType(message)).toBe(type);
  });

  it('also detects "reviewed"', () => {
    expect(getActivityType('Ana reviewed Dune')).toBe(ActivityType.REVIEWED);
  });

  it('does not treat "added" alone as want to read', () => {
    expect(getActivityType('Ana added a friend')).toBe(ActivityType.OTHER);
  });
});

describe('extractors', () => {
  it('extracts the (truncated) progress only from progress messages', () => {
    expect(extractProgress(MESSAGES[ActivityType.PROGRESS])).toBe(42);
    expect(extractProgress('Ana made progress on Dune')).toBeNull();
    expect(extractProgress(MESSAGES[ActivityType.STARTED])).toBeNull();
  });

  it('extracts the rating only from rated messages', () => {
    expect(extractRating(MESSAGES[ActivityType.RATED])).toBe(4.5);
    expect(extractRating('Ana has given a rating of many')).toBeNull();
    expect(extractRating(MESSAGES[ActivityType.STARTED])).toBeNull();
  });

  it('flags reviews only on reviewed messages', () => {
    expect(extractReview(MESSAGES[ActivityType.REVIEWED])).toBe('Has review');
    expect(extractReview(MESSAGES[ActivityType.STARTED])).toBeNull();
  });
});

describe('cleanMessage', () => {
  it('removes the [bookId] prefix', () => {
    expect(cleanMessage('[123] Ana started reading Dune')).toBe(
      'Ana started reading Dune'
    );
  });

  it('leaves messages without id untouched', () => {
    expect(cleanMessage('Ana started reading Dune')).toBe(
      'Ana started reading Dune'
    );
  });
});

describe('icon and colour per type', () => {
  it.each(Object.values(ActivityType))('defines both for %s', (type) => {
    expect(getActivityIcon(type)).toEqual(expect.any(String));
    expect(getActivityColor(type)).toMatch(/^#[0-9a-f]{6}$/);
  });
});
