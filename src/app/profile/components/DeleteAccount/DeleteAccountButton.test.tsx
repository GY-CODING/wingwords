import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { DeleteAccountButton } from './DeleteAccountButton';
import { deleteAccount } from '@/app/actions/gy-accounts/account';
import { hardNavigate } from '@/utils/navigation/hardNavigate';

jest.mock('@/app/actions/gy-accounts/account', () => ({
  deleteAccount: jest.fn(),
}));
jest.mock('@/hooks/useTranslation', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));
jest.mock('@/utils/fonts/fonts', () => ({
  lora: { style: { fontFamily: 'lora' } },
}));

jest.mock('@/utils/navigation/hardNavigate', () => ({
  hardNavigate: jest.fn(),
}));

const mockedDelete = deleteAccount as jest.MockedFunction<typeof deleteAccount>;
const assign = hardNavigate as jest.MockedFunction<typeof hardNavigate>;

beforeEach(() => {
  mockedDelete.mockReset();
  assign.mockReset();
});

const openDialog = () => {
  render(<DeleteAccountButton />);
  fireEvent.click(screen.getByText('profile.deleteAccount.button'));
};

describe('DeleteAccountButton', () => {
  it('asks before deleting anything', () => {
    openDialog();
    expect(screen.getByText('profile.deleteAccount.title')).toBeTruthy();
    expect(mockedDelete).not.toHaveBeenCalled();
  });

  it('cancelling keeps the account', async () => {
    openDialog();
    fireEvent.click(screen.getByText('profile.deleteAccount.cancel'));
    await waitFor(() =>
      expect(screen.queryByText('profile.deleteAccount.title')).toBeNull()
    );
    expect(mockedDelete).not.toHaveBeenCalled();
  });

  it('deletes the account and logs out', async () => {
    mockedDelete.mockResolvedValue(undefined);
    openDialog();
    fireEvent.click(screen.getByText('profile.deleteAccount.confirm'));
    await waitFor(() => expect(assign).toHaveBeenCalledWith('/auth/logout'));
    expect(mockedDelete).toHaveBeenCalledTimes(1);
  });

  it('shows an error and stays when the API fails', async () => {
    mockedDelete.mockRejectedValue(new Error('500'));
    openDialog();
    fireEvent.click(screen.getByText('profile.deleteAccount.confirm'));
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(assign).not.toHaveBeenCalled();
  });

  it('closes with Escape while nothing is being deleted', async () => {
    openDialog();
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    await waitFor(() =>
      expect(screen.queryByText('profile.deleteAccount.title')).toBeNull()
    );
  });

  it('stays open while the account is being deleted', async () => {
    mockedDelete.mockReturnValue(new Promise(() => {}));
    openDialog();
    fireEvent.click(screen.getByText('profile.deleteAccount.confirm'));
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    expect(screen.getByText('profile.deleteAccount.title')).toBeTruthy();
  });
});
