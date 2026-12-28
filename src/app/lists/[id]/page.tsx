'use client';

import { useParams } from 'next/navigation';
import { useList } from '@/hooks/useList';
import { useUser } from '@/hooks/useUser';
import { ListDetailView } from '../components/ListDetailView/ListDetailView';

export default function ListDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { list, isLoading, ...ownerActions } = useList(id);
  const { data: user } = useUser();

  return (
    <ListDetailView
      list={list}
      isLoading={isLoading}
      backHref="/profile?tab=1"
      owner={ownerActions}
      ownerProfileId={user?.id}
    />
  );
}
