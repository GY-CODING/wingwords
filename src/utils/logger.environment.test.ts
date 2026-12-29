import { logger } from './logger';

const mockGetState = jest.fn();
jest.mock('@/store', () => ({
  __esModule: true,
  default: { getState: () => mockGetState() },
}));

const ENV_KEYS = ['LOG_ENV', 'ENV', 'NEXT_PUBLIC_LOG_ENV', 'NODE_ENV'] as const;
const saved = Object.fromEntries(ENV_KEYS.map((k) => [k, process.env[k]]));
const env = process.env as Record<string, string | undefined>;

let warn: jest.SpyInstance;
beforeEach(() => {
  ENV_KEYS.forEach((k) => delete env[k]);
  mockGetState.mockReturnValue({ user: { profile: null } });
  warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  ENV_KEYS.forEach((k) => (env[k] = saved[k]));
  jest.restoreAllMocks();
});

const line = () => warn.mock.calls[0][0] as string;

describe('logger environment', () => {
  it.each([
    ['LOG_ENV', 'dev', 'DEV'],
    ['NEXT_PUBLIC_LOG_ENV', 'pro', 'PRO'],
  ])('reads %s', (key, value, expected) => {
    env[key] = value;
    logger.warn('Check');
    expect(line()).toContain(`"env":"${expected}"`);
  });

  it('falls back to the build mode for an unknown value', () => {
    env.ENV = 'staging';
    env.NODE_ENV = 'production';
    logger.warn('Check');
    expect(line()).toContain('"env":"PRO"');
  });

  it('uses LOCAL outside production', () => {
    env.NODE_ENV = 'test';
    logger.warn('Check');
    expect(line()).toContain('"env":"LOCAL"');
  });
});

describe('logger profile', () => {
  it('leaves the profile empty when the store fails', () => {
    mockGetState.mockImplementation(() => {
      throw new Error('no store');
    });
    logger.warn('Check');
    expect(line()).toContain('"profileId":""');
  });

  it('leaves the profile empty without a logged-in user', () => {
    logger.warn('Check');
    expect(line()).toContain('"profileId":""');
  });
});
