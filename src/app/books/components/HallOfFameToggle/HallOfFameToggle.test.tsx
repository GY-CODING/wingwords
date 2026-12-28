import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { HallOfFameToggle } from './HallOfFameToggle';

jest.mock('@/lib/i18n/I18nProvider', () => ({
  useTranslation: () => ({
    t: (key: string, params?: Record<string, unknown>) =>
      params ? `${key}:${JSON.stringify(params)}` : key,
  }),
}));

const renderToggle = (
  props: Partial<React.ComponentProps<typeof HallOfFameToggle>> = {}
) => {
  const handlers = { onAdd: jest.fn(), onRemove: jest.fn() };
  render(
    <HallOfFameToggle
      isInHallOfFame={false}
      isFull={false}
      isLoading={false}
      {...handlers}
      {...props}
    />
  );
  return handlers;
};

describe('HallOfFameToggle', () => {
  it('offers to add a book that is not in the Hall of Fame', () => {
    const { onAdd, onRemove } = renderToggle();

    fireEvent.click(
      screen.getByRole('button', { name: 'book.detail.hallOfFame.add' })
    );

    expect(onAdd).toHaveBeenCalled();
    expect(onRemove).not.toHaveBeenCalled();
  });

  it('shows the added state with a remove action', () => {
    const { onAdd, onRemove } = renderToggle({ isInHallOfFame: true });

    expect(screen.getByText('book.detail.hallOfFame.in')).toBeInTheDocument();
    const button = screen.getByRole('button', {
      name: 'book.detail.hallOfFame.remove.aria',
    });
    expect(button).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(button);

    expect(onRemove).toHaveBeenCalled();
    expect(onAdd).not.toHaveBeenCalled();
  });

  it('is disabled when the Hall of Fame is full and the book is not in it', () => {
    const { onAdd } = renderToggle({ isFull: true });

    const button = screen.getByRole('button', {
      name: 'book.detail.hallOfFame.full',
    });
    expect(button).toBeDisabled();
    fireEvent.click(button);
    expect(onAdd).not.toHaveBeenCalled();
  });

  it('still allows removing when full', () => {
    const { onRemove } = renderToggle({ isFull: true, isInHallOfFame: true });

    fireEvent.click(
      screen.getByRole('button', { name: 'book.detail.hallOfFame.remove.aria' })
    );

    expect(onRemove).toHaveBeenCalled();
  });

  it('is disabled while saving', () => {
    renderToggle({ isLoading: true });

    expect(screen.getByRole('button')).toBeDisabled();
  });
});
