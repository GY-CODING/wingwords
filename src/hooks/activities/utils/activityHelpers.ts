import { interpolate } from '@/lib/i18n/interpolate';
import { Activity } from '@/domain/activity.model';
import { truncatePercent } from '@/utils/functions/progress';

// ─── Activity message regex patterns (match cleaned API-provided EN strings) ─

const STARTED_RE = /^(.+) has started reading "(.+)" by (.+?)\.?$/;
const FINISHED_RE = /^(.+) has finished reading "(.+)" by (.+?)\.?$/;
const RATED_RE =
  /^(.+) has given a rating of ([0-9.]+) stars to "(.+)" by (.+?)\.?$/;
/** Accepts decimals: older activities were saved with float noise (55.000000000000001%). */
const PROGRESS_PERCENT_RE =
  /^(.+) has made progress \((\d+(?:\.\d+)?)%\) on "(.+)" by (.+?)\.?$/;
const PROGRESS_PAGES_RE =
  /^(.+) has made progress \((\d+) pages?\) on "(.+)" by (.+?)\.?$/;
const WANT_TO_READ_RE =
  /^(.+) has added "(.+)" by (.+?) to their want to read list\.?$/;

type MessagePattern = {
  re: RegExp;
  key: string;
  params: (m: RegExpExecArray) => Record<string, string | number>;
};

const byTitle = (m: RegExpExecArray) => ({
  username: m[1],
  title: m[2],
  author: m[3],
});

const MESSAGE_PATTERNS: MessagePattern[] = [
  { re: STARTED_RE, key: 'activity.message.started', params: byTitle },
  { re: FINISHED_RE, key: 'activity.message.finished', params: byTitle },
  {
    re: RATED_RE,
    key: 'activity.message.rated',
    params: (m) => ({
      username: m[1],
      rating: m[2],
      title: m[3],
      author: m[4],
    }),
  },
  {
    re: PROGRESS_PERCENT_RE,
    key: 'activity.message.progress.percent',
    params: (m) => ({
      username: m[1],
      percent: truncatePercent(Number(m[2])),
      title: m[3],
      author: m[4],
    }),
  },
  {
    re: PROGRESS_PAGES_RE,
    key: 'activity.message.progress.pages',
    params: (m) => ({ username: m[1], pages: m[2], title: m[3], author: m[4] }),
  },
  { re: WANT_TO_READ_RE, key: 'activity.message.wantToRead', params: byTitle },
];

/**
 * Re-constructs an activity message using translated templates.
 * Falls back to the original string if no pattern matches.
 */
export function translateActivityMessage(
  message: string,
  t: (id: string) => string
): string {
  for (const { re, key, params } of MESSAGE_PATTERNS) {
    const m = re.exec(message);
    if (m) return interpolate(t(key), params(m));
  }
  return message;
}

// ─── Locale-aware relative date ─────────────────────────────────────────────

type ElapsedUnit =
  | 'second'
  | 'minute'
  | 'hour'
  | 'day'
  | 'week'
  | 'month'
  | 'year';

/** Time since `date` in the largest unit that keeps the number readable. */
function elapsed(date: Date | string): { value: number; unit: ElapsedUnit } {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  if (seconds < 60) return { value: seconds, unit: 'second' };
  if (minutes < 60) return { value: minutes, unit: 'minute' };
  if (hours < 24) return { value: hours, unit: 'hour' };
  if (days < 7) return { value: days, unit: 'day' };
  if (days < 28) return { value: Math.floor(days / 7), unit: 'week' };
  if (days < 360) return { value: Math.floor(days / 30), unit: 'month' };
  return { value: Math.floor(days / 365), unit: 'year' };
}

/**
 * Formats a date as a relative time string using Intl.RelativeTimeFormat.
 * Produces e.g. "2 hours ago" (en), "hace 2 horas" (es), "vor 2 Stunden" (de).
 */
export function formatRelativeDateI18n(
  date: Date | string,
  locale: string
): string {
  const { value, unit } = elapsed(date);
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  return rtf.format(-value, unit);
}

export function sortActivitiesByDate(a: Activity, b: Activity): number {
  return new Date(b.date).getTime() - new Date(a.date).getTime();
}

/**
 * Extract bookId from activity message
 * Looks for pattern [bookId] in message
 */
export function extractBookId(message: string): string | null {
  const pattern = /\[(\d+)\]/;
  return pattern.exec(message)?.[1] ?? null;
}

/**
 * Clean activity message by removing [bookId] tag
 */
export function cleanActivityMessage(message: string): string {
  return message.replace(/\[\d+\]\s*/, '');
}

const SPANISH_UNITS: Record<
  Exclude<ElapsedUnit, 'second'>,
  [string, string]
> = {
  minute: ['minuto', 'minutos'],
  hour: ['hora', 'horas'],
  day: ['día', 'días'],
  week: ['semana', 'semanas'],
  month: ['mes', 'meses'],
  year: ['año', 'años'],
};

/**
 * Format date as relative time (e.g., "hace 2 horas", "hace 3 días")
 */
export function formatRelativeDate(date: Date | string): string {
  const { value, unit } = elapsed(date);
  if (unit === 'second') return 'hace unos segundos';
  const [one, many] = SPANISH_UNITS[unit];
  return `hace ${value} ${value === 1 ? one : many}`;
}
