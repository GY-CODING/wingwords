import { act, fireEvent, render, screen } from '@testing-library/react';
import { BackToTopButton } from './BackToTopButton';

jest.mock('@/hooks/useTranslation', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

const scrollTo = jest.fn();

// framer-motion also listens to the media query, so it needs the listeners.
const mediaQuery = (matches: boolean) =>
  jest.fn().mockReturnValue({
    matches,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    addListener: jest.fn(),
    removeListener: jest.fn(),
  });

const scrollPage = (y: number) =>
  act(() => {
    Object.defineProperty(window, 'scrollY', { value: y, configurable: true });
    window.dispatchEvent(new Event('scroll'));
  });

beforeEach(() => {
  scrollTo.mockClear();
  window.scrollTo = scrollTo;
  window.matchMedia = mediaQuery(false);
  Object.defineProperty(window, 'scrollY', { value: 0, configurable: true });
});

describe('BackToTopButton', () => {
  it('stays hidden near the top of the page', () => {
    render(<BackToTopButton threshold={600} />);
    scrollPage(200);
    expect(screen.queryByLabelText('common.backToTop')).toBeNull();
  });

  it('appears past the threshold and scrolls smoothly to the top', () => {
    render(<BackToTopButton threshold={600} />);
    scrollPage(900);
    fireEvent.click(screen.getByLabelText('common.backToTop'));
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
  });

  it('jumps without animation when the user reduces motion', () => {
    window.matchMedia = mediaQuery(true);
    render(<BackToTopButton />);
    scrollPage(1200);
    fireEvent.click(screen.getByLabelText('common.backToTop'));
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'auto' });
  });
});
