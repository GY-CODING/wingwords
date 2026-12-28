'use server';

import { accountRepository } from '@/server/gy-accounts/account.repository';

export async function deleteAccount(): Promise<void> {
  await accountRepository.deleteOwnAccount();
}
