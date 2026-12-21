'use client';

import { useParams } from 'next/navigation';
import { useAccountsUser } from '@/hooks/useAccountsUser';
import { ListDetailView } from '@/app/lists/components/ListDetailView/ListDetailView';

/** Read-only view of a public list, taken from the visited profile. */
export default function UserListDetailPage() {
  const { id, listId } = useParams<{ id: string; listId: string }>();
  const { lists, isLoading } = useAccountsUser(id);
  const list = lists.find((l) => l.id === listId) ?? null;

  return (
    <ListDetailView
      list={list}
      isLoading={isLoading}
      backHref={`/users/${id}?tab=1`}
    />
  );
}
