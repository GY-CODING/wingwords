'use client';

import React, { useState } from 'react';
import { Box, Button, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { lora } from '@/utils/fonts/fonts';
import { useLists } from '@/hooks/useLists';
import { useTranslation } from '@/hooks/useTranslation';
import { BookList, CreateBookListPayload } from '@/domain/list.model';
import { ListCard } from '../ListCard/ListCard';
import { CreateListModal } from '../CreateListModal/CreateListModal';
import { ListsEmptyState } from './ListsEmptyState';
import { ListsGridSkeleton } from './ListsTabSkeleton';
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
      <Box sx={{ pt: 3 }}>
        <ListsGridSkeleton />
      </Box>
    );
  }

  return (
    <>
      {lists.length === 0 ? (
        <ListsEmptyState onCreate={() => setModalOpen(true)} />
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
                fontFamily: lora.style.fontFamily,
                fontSize: 12,
                color: 'rgba(255,255,255,0.3)',
                visibility: lists.length > 1 ? 'visible' : 'hidden',
              }}
            >
              {t('lists.tab.drag-to-reorder')}
            </Typography>
            <Button
              startIcon={<AddIcon />}
              onClick={() => setModalOpen(true)}
              size="small"
              sx={{
                fontFamily: lora.style.fontFamily,
                fontWeight: 600,
                textTransform: 'none',
                background: 'rgba(147,51,234,0.12)',
                color: '#e9d5ff',
                border: '1px solid rgba(147,51,234,0.35)',
                borderRadius: '10px',
                px: 2,
                '&:hover': {
                  background: 'rgba(147,51,234,0.2)',
                  borderColor: 'rgba(147,51,234,0.6)',
                },
              }}
            >
              {t('lists.tab.new-list')}
            </Button>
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
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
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
