import { extractProgress } from '@/domain/activity.model';
import formatActivity, { EActivity } from '@/utils/constants/formatActivity';
import type HardcoverBook from '@/domain/HardcoverBook';
import { translateActivityMessage } from './activityHelpers';

const t = (id: string) =>
  id === 'activity.message.progress.percent'
    ? '{username} lleva un {percent}% de "{title}" de {author}.'
    : id;

const STORED_MESSAGE =
  'GYCODING has made progress (55.00000000000001%) on "The Way of Kings" by Brandon Sanderson.';

describe('activity progress percent', () => {
  it('translates and truncates messages saved with float noise', () => {
    expect(translateActivityMessage(STORED_MESSAGE, t)).toBe(
      'GYCODING lleva un 55% de "The Way of Kings" de Brandon Sanderson.'
    );
  });

  it('extracts a truncated percent', () => {
    expect(extractProgress(STORED_MESSAGE)).toBe(55);
  });

  it('writes new progress activities with a whole percent', () => {
    const book = {
      id: '1',
      title: 'The Way of Kings',
      author: { name: 'Brandon Sanderson' },
    } as HardcoverBook;

    expect(
      formatActivity(EActivity.BOOK_PROGRESS, 'GYCODING', book, 0.55)
    ).toBe(
      '[1] GYCODING has made progress (55%) on "The Way of Kings" by Brandon Sanderson.'
    );
    expect(
      formatActivity(EActivity.BOOK_PROGRESS, 'GYCODING', book, 0.299)
    ).toContain('(29%)');
  });
});
