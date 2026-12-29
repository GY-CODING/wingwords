import {
  cleanActivityMessage,
  extractBookId,
  formatRelativeDate,
  formatRelativeDateI18n,
  sortActivitiesByDate,
  translateActivityMessage,
} from './activityHelpers';

const templates: Record<string, string> = {
  'activity.message.started': '{username} empezó {title} de {author}',
  'activity.message.finished': '{username} terminó {title} de {author}',
  'activity.message.rated': '{username} dio {rating} a {title} de {author}',
  'activity.message.progress.percent':
    '{username} va por el {percent}% de {title} ({author})',
  'activity.message.progress.pages':
    '{username} va por la página {pages} de {title} ({author})',
  'activity.message.wantToRead':
    '{username} quiere leer {title} de {author} {missing}',
};
const t = (id: string) => templates[id];

describe('translateActivityMessage', () => {
  it.each([
    [
      'Ana has started reading "Dune" by Herbert.',
      'Ana empezó Dune de Herbert',
    ],
    [
      'Ana has finished reading "Dune" by Herbert',
      'Ana terminó Dune de Herbert',
    ],
    [
      'Ana has given a rating of 4.5 stars to "Dune" by Herbert.',
      'Ana dio 4.5 a Dune de Herbert',
    ],
    [
      'Ana has made progress (55.000000001%) on "Dune" by Herbert.',
      'Ana va por el 55% de Dune (Herbert)',
    ],
    [
      'Ana has made progress (120 pages) on "Dune" by Herbert.',
      'Ana va por la página 120 de Dune (Herbert)',
    ],
    [
      'Ana has added "Dune" by Herbert to their want to read list.',
      'Ana quiere leer Dune de Herbert {missing}',
    ],
    ['Ana wrote something else', 'Ana wrote something else'],
  ])('translates %p', (message, expected) => {
    expect(translateActivityMessage(message, t)).toBe(expected);
  });
});

describe('dates', () => {
  const NOW = new Date('2026-12-27T12:00:00Z');
  const ago = (ms: number) => new Date(NOW.getTime() - ms);
  const MIN = 60_000;
  const HOUR = 60 * MIN;
  const DAY = 24 * HOUR;

  beforeAll(() => jest.useFakeTimers().setSystemTime(NOW));
  afterAll(() => jest.useRealTimers());

  it.each([
    [10_000, 'hace unos segundos'],
    [MIN, 'hace 1 minuto'],
    [5 * MIN, 'hace 5 minutos'],
    [HOUR, 'hace 1 hora'],
    [3 * HOUR, 'hace 3 horas'],
    [DAY, 'hace 1 día'],
    [3 * DAY, 'hace 3 días'],
    [7 * DAY, 'hace 1 semana'],
    [14 * DAY, 'hace 2 semanas'],
    [30 * DAY, 'hace 1 mes'],
    [90 * DAY, 'hace 3 meses'],
    [365 * DAY, 'hace 1 año'],
    [800 * DAY, 'hace 2 años'],
  ])('formatRelativeDate %pms ago', (ms, expected) => {
    expect(formatRelativeDate(ago(ms))).toBe(expected);
  });

  it.each([
    [10_000, '10 seconds ago'],
    [5 * MIN, '5 minutes ago'],
    [3 * HOUR, '3 hours ago'],
    [3 * DAY, '3 days ago'],
    [14 * DAY, '2 weeks ago'],
    [90 * DAY, '3 months ago'],
    [800 * DAY, '2 years ago'],
  ])('formatRelativeDateI18n %pms ago', (ms, expected) => {
    expect(formatRelativeDateI18n(ago(ms).toISOString(), 'en')).toBe(expected);
  });

  it('sorts newest first', () => {
    const a = { date: ago(DAY) } as never;
    const b = { date: ago(HOUR) } as never;
    expect([a, b].sort(sortActivitiesByDate)).toEqual([b, a]);
  });
});

describe('book tag', () => {
  it('extracts and removes the book id', () => {
    expect(extractBookId('[123] Ana read')).toBe('123');
    expect(extractBookId('Ana read')).toBeNull();
    expect(cleanActivityMessage('[123] Ana read')).toBe('Ana read');
  });
});
