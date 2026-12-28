import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { useRouter } from 'next/navigation';
import { makeBook } from '@/test-utils/builders';
import { CurrentlyReadingMobile } from './CurrentlyReadingMobile';

type Slide = (dir: number) => { x: number };
type DragProps = {
  drag: 'x' | false;
  variants: { enter: Slide; exit: Slide };
  onDragStart: () => void;
  onDragEnd: (e: unknown, info: { offset: { x: number } }) => void;
};
let card: DragProps;

jest.mock('framer-motion', () => {
  const ReactActual = jest.requireActual('react');
  const motion = (Component: React.ElementType) =>
    ReactActual.forwardRef(
      (
        {
          drag,
          onDragStart,
          onDragEnd,
          dragConstraints: _c,
          dragElastic: _e,
          dragSnapToOrigin: _s,
          custom: _cu,
          variants,
          initial: _i,
          animate: _a,
          exit: _x,
          ...rest
        }: DragProps & Record<string, unknown>,
        ref: unknown
      ) => {
        card = { drag, variants, onDragStart, onDragEnd };
        return <Component ref={ref} {...rest} />;
      }
    );
  motion.span = ({ layoutId: _l, ...rest }: Record<string, unknown>) => (
    <span {...rest} />
  );
  return {
    AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
    motion,
  };
});
jest.mock('next/navigation', () => ({ useRouter: jest.fn() }));
jest.mock('@/lib/i18n/I18nProvider', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
jest.mock('../../motion/CountUp', () => ({
  CountUp: ({ value }: { value: number }) => <span>{value}</span>,
}));
jest.mock('../../motion/ProgressFill', () => ({
  ProgressFill: () => null,
}));

const push = jest.fn();
const books = [
  makeBook({
    id: '1',
    title: 'Dune',
    pageCount: 400,
    userData: { progress: 100 } as never,
  }),
  makeBook({
    id: '2',
    title: 'Emma',
    pageCount: 0,
    editions: [],
    userData: { progress: 0.5 } as never,
  }),
  makeBook({ id: '3', title: 'Ubik', userData: { progress: 0 } as never }),
];
const title = () => screen.getByRole('img').getAttribute('alt');
const swipe = (x: number) =>
  act(() => {
    card.onDragStart();
    card.onDragEnd(null, { offset: { x } });
  });

beforeEach(() => {
  jest.useFakeTimers();
  push.mockClear();
  (useRouter as jest.Mock).mockReturnValue({ push });
});
afterEach(() => jest.useRealTimers());

describe('CurrentlyReadingMobile', () => {
  it('shows a skeleton while loading and a message without books', () => {
    const { rerender, container } = render(
      <CurrentlyReadingMobile books={[]} isLoading />
    );
    expect(container.querySelector('.MuiSkeleton-root')).not.toBeNull();
    rerender(<CurrentlyReadingMobile books={[]} isLoading={false} />);
    expect(
      screen.getByText('dashboard.currentlyReading.emptyMobile')
    ).toBeInTheDocument();
  });

  it('swipes to the next and previous book, wrapping round', () => {
    render(<CurrentlyReadingMobile books={books} isLoading={false} />);
    expect(title()).toBe('Dune');
    expect(screen.getByText('100')).toBeInTheDocument();

    swipe(-60);
    expect(title()).toBe('Emma');
    expect(screen.getByText('-')).toBeInTheDocument();
    swipe(30);
    expect(title()).toBe('Emma');
    swipe(60);
    swipe(60);
    expect(title()).toBe('Ubik');
  });

  it('opens the book on tap but not on the click that ends a swipe', () => {
    render(<CurrentlyReadingMobile books={books} isLoading={false} />);
    const cover = screen.getByRole('img');
    swipe(10);
    fireEvent.click(cover);
    expect(push).not.toHaveBeenCalled();

    act(() => jest.runAllTimers());
    fireEvent.click(cover);
    expect(push).toHaveBeenCalledWith('/books/1');
  });

  it('moves with the arrows and the dots', () => {
    render(<CurrentlyReadingMobile books={books} isLoading={false} />);
    fireEvent.click(
      screen.getByLabelText('dashboard.currentlyReading.previous')
    );
    expect(title()).toBe('Ubik');
    fireEvent.click(screen.getByLabelText('dashboard.currentlyReading.next'));
    expect(title()).toBe('Dune');

    fireEvent.click(screen.getByLabelText('2 / 3'));
    expect(title()).toBe('Emma');
    expect(screen.getByLabelText('2 / 3')).toHaveAttribute(
      'aria-current',
      'true'
    );
    fireEvent.click(screen.getByLabelText('2 / 3'));
    fireEvent.click(screen.getByLabelText('1 / 3'));
    expect(title()).toBe('Dune');
  });

  it('slides in from the side it moves to', () => {
    render(<CurrentlyReadingMobile books={books} isLoading={false} />);
    expect(card.variants.enter(1).x).toBe(24);
    expect(card.variants.exit(-1).x).toBe(16);
  });

  it('cannot be dragged and has no controls with a single book', () => {
    render(
      <CurrentlyReadingMobile books={books.slice(0, 1)} isLoading={false} />
    );
    expect(card.drag).toBe(false);
    expect(
      screen.queryByLabelText('dashboard.currentlyReading.next')
    ).toBeNull();
  });

  it('stays on the last book when the list gets shorter', () => {
    const { rerender } = render(
      <CurrentlyReadingMobile books={books} isLoading={false} />
    );
    fireEvent.click(screen.getByLabelText('3 / 3'));
    rerender(
      <CurrentlyReadingMobile books={books.slice(0, 2)} isLoading={false} />
    );
    expect(title()).toBe('Emma');
  });
});
