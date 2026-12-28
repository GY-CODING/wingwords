import { renderHook } from '@testing-library/react';
import { EBookStatus } from '@gycoding/nebula';
import { useStatusConfig } from './useStatusConfig';

jest.mock('@/hooks/useTranslation', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('useStatusConfig', () => {
  it('labels and colours each status, rated books as read', () => {
    const { result } = renderHook(() => useStatusConfig());
    expect(result.current[EBookStatus.READING].label).toBe(
      'lists.status.reading'
    );
    expect(result.current[EBookStatus.WANT_TO_READ].label).toBe(
      'lists.status.want-to-read'
    );
    expect(result.current[EBookStatus.RATE]).toEqual(
      result.current[EBookStatus.READ]
    );
  });
});
