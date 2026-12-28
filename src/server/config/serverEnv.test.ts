/**
 * @jest-environment node
 */
import { EDataSource, serverEnv } from './serverEnv';

const ORIGINAL_ENV = { ...process.env };
afterEach(() => {
  process.env = { ...ORIGINAL_ENV };
});

describe('serverEnv', () => {
  it('builds the GY Books URL without trailing slashes or quotes', () => {
    process.env.GY_API = "'https://api.test///'";
    expect(serverEnv.gyBooksApiUrl).toBe('https://api.test/books');
  });

  it('fails when a required variable is missing or empty', () => {
    delete process.env.GY_API;
    expect(() => serverEnv.gyBooksApiUrl).toThrow(
      'Missing environment variable: GY_API'
    );
    process.env.MONGO_URI = '""';
    expect(() => serverEnv.mongoUri).toThrow(/MONGO_URI/);
  });

  it('reads the Mongo URI', () => {
    process.env.MONGO_URI = 'mongodb://db.test';
    expect(serverEnv.mongoUri).toBe('mongodb://db.test');
  });

  it('defaults the data source to the API', () => {
    delete process.env.GY_DATA_SOURCE;
    expect(serverEnv.dataSource).toBe(EDataSource.API);
    process.env.GY_DATA_SOURCE = ' Mongo ';
    expect(serverEnv.dataSource).toBe(EDataSource.MONGO);
  });

  it.each([
    [undefined, 10000],
    ['abc', 10000],
    ['-5', 10000],
    ['0', 10000],
    ['2500', 2500],
  ])('reads the timeout %p as %p', (raw, expected) => {
    if (raw === undefined) delete process.env.GY_API_TIMEOUT_MS;
    else process.env.GY_API_TIMEOUT_MS = raw;
    expect(serverEnv.requestTimeoutMs).toBe(expected);
  });
});
