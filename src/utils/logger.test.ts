import { logger } from './logger';

jest.mock('@/store', () => ({
  __esModule: true,
  default: {
    getState: () => ({ user: { profile: { id: 'profile-from-store' } } }),
  },
}));

const ISSUE_FORMAT =
  /^(DEBUG|INFO|WARN|ERROR) .+[.!?…] - \[\{"data": \{"env":"(LOCAL|DEV|PRO)","profileId":"[^"]*","userId":"[^"]*","additionalData":\{.*\}\}\}\]$/;

describe('logger', () => {
  const originalEnv = process.env.ENV;
  let info: jest.SpyInstance;
  let error: jest.SpyInstance;

  beforeEach(() => {
    process.env.ENV = 'PRO';
    info = jest.spyOn(console, 'info').mockImplementation(() => {});
    error = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    process.env.ENV = originalEnv;
    jest.restoreAllMocks();
  });

  it('writes the shared GYCODING line, closing the message with a full stop', () => {
    logger.info('Profile retrieved', {
      userId: 'auth0|1',
      additionalData: { route: '/api/me' },
    });

    const line = info.mock.calls[0][0] as string;
    expect(line).toMatch(ISSUE_FORMAT);
    expect(line).toBe(
      'INFO Profile retrieved. - [{"data": {"env":"PRO","profileId":"profile-from-store","userId":"auth0|1","additionalData":{"route":"/api/me"}}}]'
    );
  });

  it('keeps extra context keys inside additionalData and appends the error', () => {
    logger.error(
      'Route failed',
      { route: '/api/friends', status: 503 },
      new Error('down')
    );

    const line = error.mock.calls[0][0] as string;
    expect(line).toMatch(ISSUE_FORMAT);
    expect(line).toContain(
      '"additionalData":{"route":"/api/friends","status":503,"error":"down"}'
    );
  });

  it('does not add a second full stop', () => {
    logger.info('Already closed.');

    expect(info.mock.calls[0][0]).toMatch(/^INFO Already closed\. - /);
  });

  it('hides DEBUG lines in PRO', () => {
    const debug = jest.spyOn(console, 'debug').mockImplementation(() => {});

    logger.debug('Noise');

    expect(debug).not.toHaveBeenCalled();
  });
});
