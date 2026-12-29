import { ActivityType } from '@/domain/activity.model';
import { activityLabel } from './activityLabel';

const t = (key: string) => key;

describe('activityLabel', () => {
  it('uses the long label by default', () => {
    expect(activityLabel(t, ActivityType.STARTED)).toBe(
      'dashboard.activity.started'
    );
  });

  it('uses the short label on phones when there is one', () => {
    expect(activityLabel(t, ActivityType.PROGRESS, true)).toBe(
      'dashboard.activity.progressShort'
    );
    expect(activityLabel(t, ActivityType.RATED, true)).toBe(
      'dashboard.activity.rated'
    );
  });
});
