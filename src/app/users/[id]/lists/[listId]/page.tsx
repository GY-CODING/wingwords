'use client';

import { useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useUser } from '@/hooks/useUser';
import { useAccountsUser } from '@/hooks/useAccountsUser';
import { ListDetailView } from '@/app/lists/components/ListDetailView/ListDetailView';

/** Read-only view of a public list, taken from the visited profile. */
export default function UserListDetailPage() {
  const { id, listId } = useParams<{ id: string; listId: string }>();
  const { lists, isLoading } = useAccountsUser(id);
  const list = lists.find((l) => l.id === listId) ?? null;
  const router = useRouter();
  const { data: me } = useUser();

  // Your own shared link opens your list with its editing tools.
  useEffect(() => {
    if (me?.id === id) router.replace(`/lists/${listId}`);
  }, [me?.id, id, listId, router]);

  return (
    <ListDetailView
      list={list}
      isLoading={isLoading}
      backHref={`/users/${id}?tab=1`}
      ownerProfileId={id}
    />
  );
}
