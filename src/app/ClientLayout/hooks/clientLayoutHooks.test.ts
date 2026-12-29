import { act, renderHook } from '@testing-library/react';
import { useFriendRequests } from '@/hooks/useFriendRequests';
import { useFriendRequestsPanel } from './useFriendRequestsPanel';
import { useHeaderScroll } from './useHeaderScroll';

jest.mock('@/hooks/useFriendRequests', () => ({
  useFriendRequests: jest.fn(),
}));

describe('useHeaderScroll', () => {
  let frames: FrameRequestCallback[];

  beforeEach(() => {
    frames = [];
    jest
      .spyOn(window, 'requestAnimationFrame')
      .mockImplementation((cb) => frames.push(cb));
  });
  afterEach(() => jest.restoreAllMocks());

  const scrollTo = (y: number) => {
    Object.defineProperty(window, 'scrollY', { value: y, configurable: true });
    window.dispatchEvent(new Event('scroll'));
  };
  const flush = () => act(() => frames.splice(0).forEach((cb) => cb(0)));

  it('marks the header once the page scrolls past 20px, one frame per burst', () => {
    const { result, unmount } = renderHook(() => useHeaderScroll());
    expect(result.current.scrolled).toBe(false);

    scrollTo(50);
    scrollTo(60);
    expect(frames).toHaveLength(1);
    flush();
    expect(result.current.scrolled).toBe(true);

    scrollTo(0);
    flush();
    expect(result.current.scrolled).toBe(false);

    unmount();
    scrollTo(80);
    expect(frames).toHaveLength(0);
  });
});

describe('useFriendRequestsPanel', () => {
  it('opens, closes and clears the alerts', () => {
    const setErrorManageRequest = jest.fn();
    const setIsSuccessManageRequest = jest.fn();
    (useFriendRequests as jest.Mock).mockReturnValue({
      count: 2,
      setErrorManageRequest,
      setIsSuccessManageRequest,
    });
    const { result } = renderHook(() => useFriendRequestsPanel(undefined));

    act(() => result.current.toggle());
    expect(result.current.isOpen).toBe(true);
    act(() => result.current.close());
    expect(result.current.isOpen).toBe(false);

    result.current.handleCloseErrorAlert();
    result.current.handleCloseSuccessAlert();
    expect(setErrorManageRequest).toHaveBeenCalledWith(false);
    expect(setIsSuccessManageRequest).toHaveBeenCalledWith(false);
    expect(result.current.count).toBe(2);
  });
});
