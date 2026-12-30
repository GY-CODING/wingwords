import HardcoverBook from '@/domain/HardcoverBook';
import {
  activeFriends,
  activityTitle,
  finishedByDay,
  finishedInYear,
  friendsOnBook,
  goalPace,
  matchesFeedFilter,
  recentlyFinished,
  splitActivityText,
} from './homeData';

const book = (
  id: string,
  status: string,
  endDate?: string,
  extra: Partial<HardcoverBook> = {}
) =>
  ({
    id,
    title: `T${id}`,
    series: [],
    cover: { url: `https://assets.hardcover.app/${id}.jpg`, color: '#123456' },
    pageCount: 300,
    author: { id: 1, name: 'A', image: { url: '' }, biography: '' },
    description: '',
    averageRating: 4,
    userData: { status, endDate, rating: 4 },
    ...extra,
  }) as unknown as HardcoverBook;

const library = [
  book('a', 'READ', '2026-12-03T10:00:00Z'),
  book('b', 'READ', '2026-12-19T10:00:00Z'),
  book('c', 'READ', '2026-11-02T10:00:00Z'),
  book('d', 'READING', '2026-12-05T10:00:00Z'),
  book('e', 'READ'),
  book('f', 'READ', 'not a date'),
  book('g', 'READ', '2025-06-01T10:00:00Z', {
    cover: undefined as unknown as HardcoverBook['cover'],
  }),
];

describe('homeData', () => {
  it('maps the books finished in a month by day', () => {
    const days = finishedByDay(library, 2026, 11);
    expect(
      Object.keys(days)
        .map(Number)
        .sort((x, y) => x - y)
    ).toEqual([3, 19]);
    expect(days[3]).toMatchObject({
      id: 'a',
      title: 'Ta',
      color: '#123456',
      rating: 4,
    });
  });

  it('lists the latest finished books and counts a year', () => {
    expect(recentlyFinished(library, 2).map((b) => b.id)).toEqual(['b', 'a']);
    expect(recentlyFinished(library).length).toBe(3);
    expect(finishedInYear(library, 2026)).toBe(3);
    expect(finishedInYear([undefined as unknown as HardcoverBook], 2026)).toBe(
      0
    );
    expect(
      recentlyFinished([
        book('g', 'READ', '2025-06-01T10:00:00Z', {
          cover: undefined as unknown as HardcoverBook['cover'],
        }),
      ])[0].color
    ).toBe('#2A2233');
  });

  it('measures the pace against an even year', () => {
    expect(goalPace(15, 30, new Date(2026, 6, 2))).toBe(0);
    expect(goalPace(20, 30, new Date(2026, 6, 2))).toBe(5);
    expect(goalPace(0, 12, new Date(2026, 11, 31))).toBe(-12);
  });

  it('filters the feed by kind of activity', () => {
    const done = 'Ana has finished reading "Circe" by M.';
    expect(matchesFeedFilter(done, 'all')).toBe(true);
    expect(matchesFeedFilter(done, 'done')).toBe(true);
    expect(matchesFeedFilter(done, 'start')).toBe(false);
    expect(
      matchesFeedFilter(
        'Ana has given a rating of 4 stars to "X" by Y.',
        'review'
      )
    ).toBe(true);
    expect(
      matchesFeedFilter('Ana has started reading "X" by Y.', 'start')
    ).toBe(true);
  });

  it('splits a sentence around the name and the title', () => {
    expect(
      splitActivityText('Ana ha terminado "Circe" de M.', 'Ana', 'Circe')
    ).toEqual({
      who: 'Ana',
      before: ' ha terminado ',
      title: 'Circe',
      after: ' de M.',
    });
    expect(splitActivityText('Alguien leyó algo', 'Ana', null)).toEqual({
      who: '',
      before: 'Alguien leyó algo',
      title: '',
      after: '',
    });
    expect(splitActivityText('Ana leyó X', null, 'Circe').title).toBe('');
  });

  it('reads the title', () => {
    expect(activityTitle('x "Dune" y')).toBe('Dune');
    expect(activityTitle('no title')).toBeNull();
  });

  it('lists each active friend once, up to a limit', () => {
    const by = (profileId: string, username: string | null = profileId) => ({
      profileId,
      username,
      userPicture: null,
    });
    const feed = [by('ana'), by('leo'), by('ana'), by('x', null), by('eva')];
    expect(activeFriends(feed, 9).map((f) => f.id)).toEqual([
      'ana',
      'leo',
      'eva',
    ]);
    expect(activeFriends(feed, 2)).toHaveLength(2);
  });
});

describe('friendsOnBook', () => {
  it('tells who has read the book from who is on it', () => {
    const by = (who: string, message: string, bookId = '1') => ({
      profileId: who,
      username: who,
      userPicture: null,
      message,
      bookId,
    });
    const feed = [
      by('ana', 'ana has finished reading "X" by Y.'),
      by('ana', 'ana has started reading "X" by Y.'),
      by('leo', 'leo has made progress (4%) on "X" by Y.'),
      by('eva', 'eva has added "X" by Y to their want to read list.'),
      by('iago', 'iago has finished reading "Z" by Y.', '2'),
    ];
    expect(friendsOnBook(feed, '1', 5)).toEqual([
      { id: 'ana', name: 'ana', picture: null, done: true },
      { id: 'leo', name: 'leo', picture: null, done: false },
    ]);
  });
});
