import { detectCsvFormat, parseHardcoverCSV } from './hardcoverParser';

const HEADER = [
  'Title',
  'Author',
  'Status',
  'Hardcover Book ID',
  'Hardcover Edition ID',
  'ISBN 13',
  'ISBN 10',
  'Publisher',
  'Publish Date',
  'Rating',
  'Review',
  'Date Added',
  'Date Started',
  'Date Finished',
].join(',');

const row = (overrides: Partial<Record<string, string>> = {}) => {
  const values: Record<string, string> = {
    Title: 'The Way of Kings',
    Author: '"Brandon Sanderson, Rafael Marín"',
    Status: 'Read',
    'Hardcover Book ID': '42',
    'Hardcover Edition ID': '420',
    'ISBN 13': '9780765326355',
    'ISBN 10': '0765326353',
    Publisher: 'Tor',
    'Publish Date': '2010-08-31',
    Rating: '4.5',
    Review: 'Great',
    'Date Added': '2024-01-01',
    'Date Started': '2024-01-02',
    'Date Finished': '2024-01-10',
    ...overrides,
  };
  return HEADER.split(',')
    .map((h) => values[h])
    .join(',');
};

const csv = (...rows: string[]) => [HEADER, ...rows].join('\n');

describe('detectCsvFormat', () => {
  it.each([
    ['hardcover', 'Title,Hardcover Book ID\n1,2'],
    ['goodreads', 'Title,Exclusive Shelf\n1,2'],
    ['unknown', 'Title,Author\n1,2'],
    ['unknown', ''],
  ])('detects %s', (expected, content) => {
    expect(detectCsvFormat(content)).toBe(expected);
  });
});

describe('parseHardcoverCSV', () => {
  it('maps a Hardcover row to the Goodreads shape', () => {
    expect(parseHardcoverCSV(csv(row()))).toEqual([
      {
        goodreadsId: '42',
        title: 'The Way of Kings',
        author: 'Brandon Sanderson',
        isbn: '9780765326355',
        myRating: 4.5,
        averageRating: 0,
        shelf: 'read',
        dateRead: '2024-01-10',
        dateAdded: '2024-01-01',
        dateStarted: '2024-01-02',
        publisher: 'Tor',
        yearPublished: '2010',
        review: 'Great',
        hardcoverEditionId: '420',
      },
    ]);
  });

  it.each([
    ['Read', 'read'],
    ['Currently Reading', 'currently-reading'],
    ['Want to Read', 'to-read'],
  ])('maps the status %s to the shelf %s', (status, shelf) => {
    expect(parseHardcoverCSV(csv(row({ Status: status })))[0]?.shelf).toBe(
      shelf
    );
  });

  it('uses the defaults for optional empty fields', () => {
    const [book] = parseHardcoverCSV(
      csv(
        row({
          'Hardcover Edition ID': '',
          'ISBN 13': '',
          Rating: '',
          Review: '',
          'Date Started': '',
          'Date Finished': '',
        })
      )
    );
    expect(book).toMatchObject({
      hardcoverEditionId: undefined,
      isbn: '0765326353',
      myRating: 0,
      review: null,
      dateStarted: null,
      dateRead: null,
    });
  });

  it.each([
    ['an unknown status', { Status: 'Paused' }],
    ['no title', { Title: '' }],
    ['no author', { Author: '' }],
    ['no Hardcover id', { 'Hardcover Book ID': '' }],
  ])('skips rows with %s', (_label, overrides) => {
    expect(parseHardcoverCSV(csv(row(overrides)))).toEqual([]);
  });

  it('skips blank lines and keeps the valid rows', () => {
    const books = parseHardcoverCSV(
      csv(row(), '   ', row({ 'Hardcover Book ID': '43' }))
    );
    expect(books.map((b) => b.goodreadsId)).toEqual(['42', '43']);
  });

  it('returns nothing without data rows', () => {
    expect(parseHardcoverCSV(HEADER)).toEqual([]);
    expect(parseHardcoverCSV('')).toEqual([]);
  });

  it('returns nothing when the Hardcover columns are missing', () => {
    expect(parseHardcoverCSV('Title,Author\nA,B')).toEqual([]);
    expect(parseHardcoverCSV('Title,Hardcover Book ID\nA,1')).toEqual([]);
  });
});

describe('parseHardcoverCSV with incomplete rows', () => {
  it('fills the missing columns of a short row', () => {
    const csv = [
      'Title,Author,Status,Hardcover Book ID,ISBN 10',
      'Dune,Herbert,Want to Read,7,0441013597',
      'Emma,Austen,Currently Reading,8',
    ].join('\n');
    expect(parseHardcoverCSV(csv)).toEqual([
      expect.objectContaining({
        goodreadsId: '7',
        isbn: '0441013597',
        myRating: 0,
        shelf: 'to-read',
        dateRead: null,
        dateAdded: '',
        dateStarted: null,
        publisher: '',
        yearPublished: '',
        review: null,
        hardcoverEditionId: undefined,
      }),
      expect.objectContaining({
        goodreadsId: '8',
        isbn: '',
        shelf: 'currently-reading',
      }),
    ]);
  });

  it('skips rows without status, title, author or id', () => {
    const csv = [
      'Title,Author,Status,Hardcover Book ID',
      '',
      'Dune,Herbert',
      ',Herbert,Read,1',
      'Dune,,Read,1',
      'Dune,Herbert,Read,',
      'Dune,Herbert,Read',
    ].join('\n');
    expect(parseHardcoverCSV(csv)).toEqual([]);
  });

  it('skips rows that end before the title or author', () => {
    const csv = [
      'Status,Hardcover Book ID,Title,Author',
      'Read,1',
      'Read,1,Dune',
    ].join('\n');
    expect(parseHardcoverCSV(csv)).toEqual([]);
  });
});
