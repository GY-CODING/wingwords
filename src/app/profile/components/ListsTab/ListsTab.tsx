'use client';

import React, { useState } from 'react';
import { Box, Skeleton, Typography } from '@mui/material';
import { WwButton } from '@/app/components/ww/WwButton';
import { WW } from '@/app/components/ww/tokens';
import { useLists } from '@/hooks/useLists';
import { useTranslation } from '@/hooks/useTranslation';
import { BookList, CreateBookListPayload } from '@/domain/list.model';
import { ListCard } from '../ListCard/ListCard';
import { CreateListModal } from '../CreateListModal/CreateListModal';
import { EmptyShelf } from '@/app/components/ww/EmptyShelf';
import { LibraryIcon } from '../Library/icons';
import { LIST_CARD_SX, SortableListsGrid } from './SortableListsGrid';

interface ListsTabProps {
  isOwnProfile: boolean;
  userId: string;
  /** Lists of a visited profile. The API only sends the public ones. */
  visitorLists?: BookList[];
}

export function ListsTab({
  isOwnProfile,
  userId,
  visitorLists,
}: Readonly<ListsTabProps>) {
  if (isOwnProfile) return <OwnLists />;

  return (
    <ListsGrid
      lists={visitorLists ?? []}
      getHref={(list) => `/users/${userId}/lists/${list.id}`}
    />
  );
}

function OwnLists() {
  const {
    lists,
    isLoading,
    isCreating,
    createList,
    setVisibility,
    reorderLists,
  } = useLists();
  const [modalOpen, setModalOpen] = useState(false);
  const { t } = useTranslation();

  const handleCreate = async (payload: CreateBookListPayload) => {
    await createList(payload);
    setModalOpen(false);
  };

  if (isLoading) {
    return (
      <Box
        aria-busy="true"
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          gap: 3,
        }}
      >
        {[0, 1].map((i) => (
          <Skeleton
            key={i}
            variant="rounded"
            height={250}
            sx={{ bgcolor: WW.surface, borderRadius: '24px' }}
          />
        ))}
      </Box>
    );
  }

  return (
    <>
      {lists.length === 0 ? (
        <EmptyShelf
          title={t('lists.tab.empty')}
          action={t('lists.tab.create')}
          onAction={() => setModalOpen(true)}
        />
      ) : (
        <>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
              mb: 2,
            }}
          >
            <Typography
              sx={{
                fontFamily: WW.serif,
                fontSize: 16,
                color: WW.mute,
                visibility: lists.length > 1 ? 'visible' : 'hidden',
              }}
            >
              {t('lists.tab.drag-to-reorder')}
            </Typography>
            <WwButton
              variant="outline"
              size="sm"
              startIcon={<LibraryIcon name="plus" size={18} />}
              onClick={() => setModalOpen(true)}
            >
              {t('lists.tab.new-list')}
            </WwButton>
          </Box>
          <SortableListsGrid
            lists={lists}
            getHref={(list) => `/lists/${list.id}`}
            onReorder={reorderLists}
            onVisibilityChange={setVisibility}
          />
        </>
      )}

      <CreateListModal
        open={modalOpen}
        isSubmitting={isCreating}
        onClose={() => setModalOpen(false)}
        onSubmit={handleCreate}
      />
    </>
  );
}

interface ListsGridProps {
  lists: BookList[];
  getHref: (list: BookList) => string;
}

function ListsGrid({ lists, getHref }: Readonly<ListsGridProps>) {
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>
      {lists.map((list) => (
        <Box
          key={list.id}
          sx={{
            ...LIST_CARD_SX,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <ListCard list={list} href={getHref(list)} />
        </Box>
      ))}
    </Box>
  );
}
