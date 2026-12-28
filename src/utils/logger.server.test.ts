/**
 * @jest-environment node
 */
import { logger } from './logger';

jest.mock('@/store', () => ({
  __esModule: true,
  default: { getState: () => ({ user: { profile: { id: 'from-store' } } }) },
}));

describe('logger on the server', () => {
  it('does not read the browser store', () => {
    const info = jest.spyOn(console, 'info').mockImplementation(() => {});
    logger.info('Server line');
    expect(info.mock.calls[0][0]).not.toContain('from-store');
    info.mockRestore();
  });
});
