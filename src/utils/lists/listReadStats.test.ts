import { EBookStatus } from '@gycoding/nebula';
import { listReadStats } from './listReadStats';

describe('listReadStats', () => {
  it('is zero without a library or with an empty list', () => {
    expect(listReadStats(undefined, ['1'])).toEqual({
      readCount: 0,
      readPercent: 0,
    });
    expect(listReadStats([{ id: '1' }], [])).toEqual({
      readCount: 0,
      readPercent: 0,
    });
  });

  it('counts finished books that are in the list', () => {
    const library = [
      { id: 1, userData: { status: EBookStatus.READ } },
      { id: '2', userData: { status: EBookStatus.RATE } },
      { id: '3', userData: { status: EBookStatus.READING } },
      { id: '4', userData: { status: EBookStatus.READ } },
      { id: '5' },
    ];
    expect(listReadStats(library, ['1', '2', '3'])).toEqual({
      readCount: 2,
      readPercent: 67,
    });
  });
});
