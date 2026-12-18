import type { Stats } from '@/domain/stats.model';
import reducer, {
  clearStats,
  setStats,
  setStatsError,
  setStatsLoading,
} from './statsSlice';

const empty = reducer(undefined, { type: 'init' });
const stats = { totalBooks: 3 } as unknown as Stats;

describe('statsSlice', () => {
  it('starts empty', () => {
    expect(empty).toEqual({
      data: null,
      isLoading: false,
      error: null,
      userId: null,
    });
  });

  it('flags loading and clears the previous error', () => {
    const state = reducer(
      reducer(empty, setStatsError('boom')),
      setStatsLoading()
    );
    expect(state).toMatchObject({ isLoading: true, error: null });
  });

  it('stores the stats of a user and stops loading', () => {
    const state = reducer(
      reducer(empty, setStatsLoading()),
      setStats({ data: stats, userId: 'u1' })
    );
    expect(state).toMatchObject({
      data: stats,
      userId: 'u1',
      isLoading: false,
    });
  });

  it('stores an error and stops loading', () => {
    const state = reducer(
      reducer(empty, setStatsLoading()),
      setStatsError('boom')
    );
    expect(state).toMatchObject({ error: 'boom', isLoading: false });
  });

  it('clears everything', () => {
    const state = reducer(
      reducer(empty, setStats({ data: stats, userId: 'u1' })),
      clearStats()
    );
    expect(state).toEqual(empty);
  });
});
