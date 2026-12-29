import { fireEvent, render, screen } from '@testing-library/react';
import { EListVisibility } from '@/domain/list.model';
import { CreateListModal } from './CreateListModal';

jest.mock('@/hooks/useTranslation', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

function renderModal(isSubmitting = false) {
  const onSubmit = jest.fn();
  const onClose = jest.fn();
  render(
    <CreateListModal
      open
      isSubmitting={isSubmitting}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  );
  const name = screen.getByLabelText(/lists.modal.name.label/);
  const description = screen.getByLabelText(/lists.modal.description.label/);
  const submit = screen.getByRole('button', {
    name: isSubmitting ? 'lists.modal.creating' : 'lists.modal.create',
  });
  return { onSubmit, onClose, name, description, submit };
}

describe('CreateListModal', () => {
  it('does not create a list without a name', () => {
    const { onSubmit, name, submit } = renderModal();
    expect(submit).toBeDisabled();
    fireEvent.change(name, { target: { value: '   ' } });
    fireEvent.submit(submit.closest('form') as HTMLFormElement);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('creates a private list by default and clears the form', () => {
    const { onSubmit, name, submit } = renderModal();
    fireEvent.change(name, { target: { value: '  Cosmere  ' } });
    fireEvent.click(submit);
    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Cosmere',
      description: undefined,
      visibility: EListVisibility.PRIVATE,
    });
    expect(name).toHaveValue('');
  });

  it('creates a public list with a description', () => {
    const { onSubmit, name, description, submit } = renderModal();
    fireEvent.change(name, { target: { value: 'Cosmere' } });
    fireEvent.change(description, { target: { value: ' Sanderson ' } });
    const toggle = screen.getByRole('switch');
    fireEvent.click(toggle);
    expect(
      screen.getByText('lists.visibility.public.hint')
    ).toBeInTheDocument();
    fireEvent.click(toggle);
    expect(
      screen.getByText('lists.visibility.private.hint')
    ).toBeInTheDocument();
    fireEvent.click(toggle);
    fireEvent.click(submit);
    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Cosmere',
      description: 'Sanderson',
      visibility: EListVisibility.PUBLIC,
    });
  });

  it('clears the form when closed', () => {
    const { onClose, name } = renderModal();
    fireEvent.change(name, { target: { value: 'Borrador' } });
    fireEvent.click(screen.getAllByRole('button')[0]);
    expect(onClose).toHaveBeenCalled();
    expect(name).toHaveValue('');
  });

  it('shows the saving state', () => {
    const { submit } = renderModal(true);
    expect(submit).toBeDisabled();
  });
});
