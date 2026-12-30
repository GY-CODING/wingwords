/**
 * @jest-environment node
 */
import { TtlCache } from './ttlCache';

const loader = () =>
  jest.fn(async (keys: string[]) => new Map(keys.map((k) => [k, `v${k}`])));

describe('TtlCache', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());
  const make = (maxEntries = 10) => new TtlCache({ ttlMs: 1000, maxEntries });

  it('only loads the unknown keys, once', async () => {
    const cache = make();
    const load = loader();
    await cache.getMany(['a', 'a'], load);
    const found = await cache.getMany(['a', 'b'], load);
    expect([...found]).toEqual([
      ['a', 'va'],
      ['b', 'vb'],
    ]);
    expect(load.mock.calls).toEqual([[['a']], [['b']]]);
  });

  it('shares a load that is under way', async () => {
    const cache = make();
    const load = loader();
    await Promise.all([cache.getMany(['a'], load), cache.getMany(['a'], load)]);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('loads again what has expired or was not found', async () => {
    const cache = make();
    const load = loader();
    await cache.getMany(['a'], load);
    jest.advanceTimersByTime(1001);
    await cache.getMany(['a'], load);
    expect(load).toHaveBeenCalledTimes(2);

    const nothing = jest.fn(async () => new Map<string, string>());
    expect((await cache.getMany(['z'], nothing)).size).toBe(0);
    await cache.getMany(['z'], nothing);
    expect(nothing).toHaveBeenCalledTimes(2);
  });

  it('uses the expired value when the source fails, and fails without one', async () => {
    const cache = make();
    const fail = () => Promise.reject(new Error('down'));
    await cache.getMany(['a'], loader());
    jest.advanceTimersByTime(1001);
    expect((await cache.getMany(['a'], fail)).get('a')).toBe('va');
    await expect(cache.getMany(['b'], fail)).rejects.toThrow('down');
  });

  it('drops the least used when full', async () => {
    const cache = make(2);
    const load = loader();
    await cache.getMany(['a', 'b'], load);
    await cache.getMany(['a'], load);
    await cache.getMany(['c'], load);
    load.mockClear();
    await cache.getMany(['a', 'c'], load);
    expect(load).not.toHaveBeenCalled();
    await cache.getMany(['b'], load);
    expect(load).toHaveBeenCalledWith(['b']);
  });
});
