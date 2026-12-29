import 'server-only';

/**
 * Where GY Books data is read from.
 * `mongo` is the contingency source for when the API is unreachable
 * (e.g. Cloudflare DNS outages); only the resources that implement it use it.
 */
export enum EDataSource {
  API = 'api',
  MONGO = 'mongo',
}

const DEFAULT_REQUEST_TIMEOUT_MS = 10_000;

/** Some deploy environments wrap values in quotes. */
const unquote = (value: string | undefined): string | undefined =>
  value?.replaceAll(/['"]/g, '').trim() || undefined;

function withoutTrailingSlashes(url: string): string {
  let end = url.length;
  while (end > 0 && url[end - 1] === '/') end--;
  return url.slice(0, end);
}

function requireEnv(name: string): string {
  const value = unquote(process.env[name]);
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

function parseDataSource(value: string | undefined): EDataSource {
  const normalized = unquote(value)?.toLowerCase();
  if (!normalized) return EDataSource.API;
  if (Object.values(EDataSource).includes(normalized as EDataSource)) {
    return normalized as EDataSource;
  }
  throw new Error(
    `Invalid GY_DATA_SOURCE "${value}". Expected one of: ${Object.values(EDataSource).join(', ')}`
  );
}

function parseTimeout(value: string | undefined): number {
  const parsed = Number(unquote(value));
  return Number.isFinite(parsed) && parsed > 0
    ? parsed
    : DEFAULT_REQUEST_TIMEOUT_MS;
}

/** Read lazily so a missing variable only fails the code path that needs it. */
export const serverEnv = {
  get gyBooksApiUrl(): string {
    return `${withoutTrailingSlashes(requireEnv('GY_API'))}/books`;
  },
  /** Only for deleting the account, as the apps do; the rest of Accounts lives in GY Accounts. */
  get gyAccountsApiUrl(): string {
    return `${withoutTrailingSlashes(requireEnv('GY_API'))}/accounts`;
  },
  get dataSource(): EDataSource {
    return parseDataSource(process.env.GY_DATA_SOURCE);
  },
  get mongoUri(): string {
    return requireEnv('MONGO_URI');
  },
  get requestTimeoutMs(): number {
    return parseTimeout(process.env.GY_API_TIMEOUT_MS);
  },
};
