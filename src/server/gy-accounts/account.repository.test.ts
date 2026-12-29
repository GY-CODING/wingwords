/**
 * @jest-environment node
 */
import { deleteAccount } from '@/app/actions/gy-accounts/account';
import { gyAccountsClient } from '../http/gyBooksClient';
import { ACCOUNTS_ENDPOINTS, accountRepository } from './account.repository';

jest.mock('../http/gyBooksClient', () => ({
  gyAccountsClient: { delete: jest.fn() },
}));

const client = gyAccountsClient as jest.Mocked<typeof gyAccountsClient>;

beforeEach(() => jest.resetAllMocks());

describe('accountRepository', () => {
  it('deletes the user of the session token', async () => {
    await accountRepository.deleteOwnAccount();
    expect(client.delete).toHaveBeenCalledWith(ACCOUNTS_ENDPOINTS.ownUser);
  });
});

describe('deleteAccount action', () => {
  it('deletes the own account through the repository', async () => {
    await deleteAccount();
    expect(client.delete).toHaveBeenCalledTimes(1);
  });

  it('lets the error reach the button', async () => {
    client.delete.mockRejectedValue(new Error('500'));
    await expect(deleteAccount()).rejects.toThrow('500');
  });
});
