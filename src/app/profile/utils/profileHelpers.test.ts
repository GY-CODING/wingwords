import { makeBook, makeEdition } from '@/test-utils/builders';
import type HardcoverBook from '@/domain/HardcoverBook';
import { EBookStatus } from '@gycoding/nebula';
import type { UserData } from '@gycoding/nebula';
import { ProfileBookHelpers } from './profileHelpers';
import type { ProfileFilters } from './profileTypes';

const userData = (data: Record<string, unknown>) => data as unknown as UserData;

const dune = makeBook({
  id: '1',
  title: 'Dune',
  author: { id: 1, name: 'Frank Herbert', image: { url: '' }, biography: '' },
  series: [{ id: 1, name: 'Dune Chronicles' }],
  userData: userData({ status: EBookStatus.READ, rating: 5 }),
});
const mistborn = makeBook({
  id: '2',
  title: 'Mistborn',
  userData: userData({ status: EBookStatus.READING, rating: 3 }),
});
const standalone = makeBook({
  id: '3',
  title: 'Elantris',
  series: [],
  userData: userData({ status: EBookStatus.WANT_TO_READ }),
});
const books = [dune, mistborn, standalone];

const filters = (overrides: Partial<ProfileFilters> = {}): ProfileFilters => ({
  status: null,
  author: '',
  series: '',
  rating: 0,
  search: '',
  orderBy: 'title',
  orderDirection: 'asc',
  ...overrides,
});

const titles = (list: HardcoverBook[]) => list.map((b) => b.title);

describe('ProfileBookHelpers.generateFilterOptions', () => {
  it('builds the translated status options and the sorted unique authors and series', () => {
    const options = ProfileBookHelpers.generateFilterOptions(
      [...books, dune, makeBook({ id: '9', author: undefined as never })],
      (key) => `t:${key}`
    );
    expect(options.statusOptions.map((o) => o.label)).toEqual([
      't:book.rating.status.wantToRead',
      't:book.rating.status.reading',
      't:book.rating.status.read',
      't:book.rating.status.notFinished',
    ]);
    expect(options.statusOptions[3]?.value).toBe('NOT_FINISHED');
    expect(options.authorOptions).toEqual([
      'Brandon Sanderson',
      'Frank Herbert',
    ]);
    expect(options.seriesOptions).toEqual(['Dune Chronicles', 'Mistborn']);
  });

  it('ignores blank names', () => {
    const blank = makeBook({
      author: { id: 1, name: '  ', image: { url: '' }, biography: '' },
      series: [{ id: 1, name: '' }],
    });
    const options = ProfileBookHelpers.generateFilterOptions([blank], (k) => k);
    expect(options.authorOptions).toEqual([]);
    expect(options.seriesOptions).toEqual([]);
  });
});

describe('ProfileBookHelpers.filterBooks', () => {
  it('returns everything without filters', () => {
    expect(ProfileBookHelpers.filterBooks(books, filters())).toHaveLength(3);
  });

  it.each([
    ['status', { status: EBookStatus.READ }, ['Dune']],
    ['author', { author: 'Frank Herbert' }, ['Dune']],
    ['series', { series: 'Mistborn' }, ['Mistborn']],
    ['minimum rating', { rating: 4 }, ['Dune']],
  ] as const)('filters by %s', (_label, overrides, expected) => {
    expect(
      titles(ProfileBookHelpers.filterBooks(books, filters(overrides)))
    ).toEqual(expected);
  });

  it('excludes books without a series when filtering by series', () => {
    expect(
      ProfileBookHelpers.filterBooks(
        [standalone],
        filters({ series: 'Mistborn' })
      )
    ).toEqual([]);
  });

  it.each([
    ['title', 'elan', ['Elantris']],
    ['author', 'herbert', ['Dune']],
    ['series', 'chronicles', ['Dune']],
    ['nothing', 'zzz', []],
  ])('searches by %s', (_label, search, expected) => {
    expect(
      titles(ProfileBookHelpers.filterBooks(books, filters({ search })))
    ).toEqual(expected);
  });

  it('searches the title of the selected edition', () => {
    const withEdition = makeBook({
      title: 'Original',
      editions: [makeEdition({ id: 5, title: 'Edición Especial' })],
      userData: userData({ editionId: 5 }),
    });
    expect(
      ProfileBookHelpers.filterBooks(
        [withEdition],
        filters({ search: 'especial' })
      )
    ).toHaveLength(1);
  });
});

describe('ProfileBookHelpers.sortBooks', () => {
  it.each([
    ['title', 'asc', ['Dune', 'Elantris', 'Mistborn']],
    ['title', 'desc', ['Mistborn', 'Elantris', 'Dune']],
    ['author', 'asc', ['Mistborn', 'Elantris', 'Dune']],
    ['series', 'asc', ['Elantris', 'Dune', 'Mistborn']],
    ['rating', 'desc', ['Dune', 'Mistborn', 'Elantris']],
    ['rating', 'asc', ['Elantris', 'Mistborn', 'Dune']],
    ['unknown', 'asc', ['Dune', 'Elantris', 'Mistborn']],
  ] as const)('sorts by %s %s', (orderBy, direction, expected) => {
    expect(
      titles(ProfileBookHelpers.sortBooks(books, orderBy, direction))
    ).toEqual(expected);
  });

  it('does not mutate the input', () => {
    const input = [...books];
    ProfileBookHelpers.sortBooks(input, 'title', 'desc');
    expect(input).toEqual(books);
  });
});

describe('ProfileBookHelpers.removeDuplicateBooks', () => {
  it('keeps the first book of each id', () => {
    expect(
      ProfileBookHelpers.removeDuplicateBooks([dune, mistborn, dune])
    ).toEqual([dune, mistborn]);
  });
});

describe('ProfileBookHelpers with incomplete books', () => {
  const bare = {
    ...makeBook({ id: '9', title: '' }),
    author: undefined,
    series: undefined,
    userData: undefined,
  } as unknown as HardcoverBook;
  const unnamedSeries = makeBook({
    id: '8',
    title: 'Warbreaker',
    series: [{ id: 2 } as never],
    userData: userData({ status: EBookStatus.READ, rating: 'x' }),
  });
  const all = [dune, bare, unnamedSeries];

  it('leaves out missing authors and series in the options', () => {
    const options = ProfileBookHelpers.generateFilterOptions(all, (k) => k);
    expect(options.authorOptions).toEqual([
      'Brandon Sanderson',
      'Frank Herbert',
    ]);
    expect(options.seriesOptions).toEqual(['Dune Chronicles']);
  });

  it('filters books without author, series or rating', () => {
    expect(
      ProfileBookHelpers.filterBooks(all, filters({ author: 'Frank Herbert' }))
    ).toEqual([dune]);
    expect(
      ProfileBookHelpers.filterBooks(
        all,
        filters({ series: 'Dune Chronicles' })
      )
    ).toEqual([dune]);
    expect(ProfileBookHelpers.filterBooks(all, filters({ rating: 1 }))).toEqual(
      [dune]
    );
    expect(
      ProfileBookHelpers.filterBooks(all, filters({ status: EBookStatus.READ }))
    ).toEqual([dune, unnamedSeries]);
  });

  it('searches by title, author or series and skips empty fields', () => {
    expect(
      ProfileBookHelpers.filterBooks(all, filters({ search: 'chron' }))
    ).toEqual([dune]);
    expect(
      ProfileBookHelpers.filterBooks(all, filters({ search: 'sand' }))
    ).toEqual([unnamedSeries]);
    expect(
      ProfileBookHelpers.filterBooks(all, filters({ search: 'zzz' }))
    ).toEqual([]);
  });

  it.each(['author', 'series', 'rating', 'title'])(
    'sorts by %s with missing values last or first',
    (orderBy) => {
      const asc = ProfileBookHelpers.sortBooks(all, orderBy, 'asc');
      const desc = ProfileBookHelpers.sortBooks(all, orderBy, 'desc');
      const key = (b: HardcoverBook) =>
        orderBy === 'rating'
          ? typeof b.userData?.rating === 'number'
            ? b.userData.rating
            : 0
          : orderBy === 'author'
            ? (b.author?.name ?? '')
            : orderBy === 'series'
              ? (b.series?.[0]?.name ?? '')
              : b.title;
      const keys = asc.map(key);
      expect(desc.map(key)).toEqual([...keys].reverse());
    }
  );
});
