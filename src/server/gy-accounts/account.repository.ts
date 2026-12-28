import 'server-only';
import { gyAccountsClient } from '../http/gyBooksClient';

export const ACCOUNTS_ENDPOINTS = {
  /** Own user, resolved by the back from the `Authorization` token. */
  ownUser: '/user',
};

export const accountRepository = {
  deleteOwnAccount: () => gyAccountsClient.delete(ACCOUNTS_ENDPOINTS.ownUser),
};
