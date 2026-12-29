'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Box } from '@mui/material';
import { EmptyShelf } from '@/app/components/ww/EmptyShelf';
import { WwButton } from '@/app/components/ww/WwButton';
import { pageSx, WW } from '@/app/components/ww/tokens';
import { LibraryIcon } from '@/app/profile/components/Library/icons';
import { useRouter } from 'next/navigation';
import { useTranslation } from '@/hooks/useTranslation';
import { UseListReturn } from '@/hooks/useList';
import {
  BookList,
  EListVisibility,
  UpdateBookListMetaPayload,
} from '@/domain/list.model';
import { listShareUrl } from '@/utils/shareLinks';
import { sortBooksByOrder } from '@/mapper/list.mapper';
import { AddBookSearch } from '../AddBookSearch/AddBookSearch';
import { DeleteListDialog } from '../DeleteListDialog/DeleteListDialog';
import { ListDetailSkeleton } from '../ListDetailSkeleton/ListDetailSkeleton';
import { ListHeader } from '../ListHeader/ListHeader';
import { ListMetaEditor } from '../ListMetaEditor/ListMetaEditor';
import { SortableBooksGrid } from '../SortableBooksGrid/SortableBooksGrid';
import { useListItems } from '../../hooks/useListItems';
import { EnrichedItem } from '../listDetail.types';

export type ListOwnerActions = Pick<
  UseListReturn,
  | 'addBook'
  | 'reorderBooks'
  | 'updateMeta'
  | 'setVisibility'
  | 'removeBook'
  | 'deleteList'
>;

interface ListDetailViewProps {
  list: BookList | null;
  isLoading: boolean;
  backHref: string;
  /** Present only when the viewer owns the list; without it the view is read-only. */
  owner?: ListOwnerActions;
  /** Profile id of the list's owner: builds the share link. */
  ownerProfileId?: string;
}

export function ListDetailView({
  list,
  isLoading,
  backHref,
  owner,
  ownerProfileId,
}: ListDetailViewProps) {
  const router = useRouter();
  const { t } = useTranslation();
  const canEdit = !!owner;
  const [isCopied, setIsCopied] = useState(false);
  const isPublic = list?.visibility === EListVisibility.PUBLIC;
  const canShare = isPublic && !!ownerProfileId;

  const share = () => {
    if (!list || !ownerProfileId) return;
    navigator.clipboard
      .writeText(listShareUrl(ownerProfileId, list.id))
      .then(() => {
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
      })
      .catch(() => {});
  };
  const { itemMap, libraryBookIds, readCount, readPercent } =
    useListItems(list);

  const [orderedIds, setOrderedIds] = useState<string[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (list) {
      setOrderedIds(sortBooksByOrder(list.books).map((b) => b.id));
    }
  }, [list]);

  const sortedItems = orderedIds
    .map((id) => itemMap.get(String(id)))
    .filter((i): i is EnrichedItem => !!i);
  const existingIds = useMemo(() => new Set(orderedIds), [orderedIds]);

  const handleReorder = async (newOrder: string[]) => {
    setOrderedIds(newOrder);
    await owner?.reorderBooks(newOrder);
  };
  const handleSaveMeta = async (payload: UpdateBookListMetaPayload) => {
    await owner?.updateMeta(payload);
    setIsEditing(false);
  };

  const handleAddBook = async (bookId: string) => {
    await owner?.addBook(bookId);
    setOrderedIds((prev) => (prev.includes(bookId) ? prev : [...prev, bookId]));
  };

  const handleRemoveBook = (bookId: string) => {
    void owner?.removeBook(bookId);
  };

  const handleDeleteList = async () => {
    setIsDeleting(true);
    await owner?.deleteList();
    router.push(backHref);
  };

  return (
    <Box sx={{ ...pageSx, pt: { xs: 2, md: 4 }, pb: { xs: 14, md: 15 } }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          gap: 1,
          mb: { xs: 3, md: 4 },
        }}
      >
        <WwButton
          href={backHref}
          variant="ghost"
          size="sm"
          startIcon={<LibraryIcon name="left" size={18} />}
        >
          {t('profile.nav.lists')}
        </WwButton>
        <Box sx={{ display: 'flex', gap: 1 }}>
          {canShare && (
            <WwButton variant="soft" size="sm" onClick={share}>
              <span aria-live="polite">
                {isCopied
                  ? t('lists.detail.share.copied')
                  : t('lists.detail.share')}
              </span>
            </WwButton>
          )}
          {list && ownerProfileId && !isPublic && (
            <Box
              component="span"
              sx={{
                alignSelf: 'center',
                textAlign: 'right',
                fontFamily: WW.serif,
                fontSize: 15,
                color: WW.mute,
              }}
            >
              {t('lists.detail.share.private')}
            </Box>
          )}
          {canEdit && list && (
            <WwButton
              variant="ghost"
              size="sm"
              onClick={() => setShowDeleteConfirm(true)}
            >
              {t('lists.detail.delete-list')}
            </WwButton>
          )}
        </Box>
      </Box>

      {canEdit && list && (
        <DeleteListDialog
          open={showDeleteConfirm}
          listName={list.name}
          isDeleting={isDeleting}
          onCancel={() => setShowDeleteConfirm(false)}
          onConfirm={handleDeleteList}
        />
      )}

      {isLoading ? (
        <ListDetailSkeleton />
      ) : !list ? (
        <EmptyShelf title={t('lists.detail.not-found')} />
      ) : (
        <>
          {isEditing ? (
            <ListMetaEditor
              initialName={list.name}
              initialDescription={list.description}
              onSave={handleSaveMeta}
              onCancel={() => setIsEditing(false)}
            />
          ) : (
            <ListHeader
              list={list}
              coverUrls={sortedItems
                .map((i) => i.coverUrl)
                .filter(Boolean)
                .slice(0, 5)}
              readCount={readCount}
              readPercent={readPercent}
              onEdit={canEdit ? () => setIsEditing(true) : undefined}
              onToggleVisibility={owner?.setVisibility}
            >
              {canEdit && (
                <WwButton
                  size="sm"
                  ariaPressed={showSearch}
                  startIcon={<LibraryIcon name="plus" size={18} />}
                  onClick={() => {
                    setShowSearch((s) => !s);
                    setTimeout(
                      () => searchRef.current?.querySelector('input')?.focus(),
                      50
                    );
                  }}
                >
                  {t('lists.detail.add-books')}
                </WwButton>
              )}
            </ListHeader>
          )}

          {canEdit && showSearch && (
            <Box ref={searchRef} sx={{ maxWidth: 620, mt: 3 }}>
              <AddBookSearch
                existingIds={existingIds}
                libraryBookIds={libraryBookIds}
                onAdd={handleAddBook}
              />
            </Box>
          )}

          <Box sx={{ mt: { xs: 5, md: 9 } }}>
            {sortedItems.length === 0 ? (
              <EmptyShelf title={t('lists.detail.empty')} />
            ) : (
              <>
                {canEdit && sortedItems.length > 1 && (
                  <Box
                    component="p"
                    sx={{
                      m: '0 0 20px',
                      fontFamily: WW.serif,
                      fontSize: 16,
                      color: WW.mute,
                      '&::first-letter': { textTransform: 'uppercase' },
                    }}
                  >
                    {t('lists.detail.drag-to-reorder')}
                  </Box>
                )}
                <SortableBooksGrid
                  items={sortedItems}
                  canEdit={canEdit}
                  onReorder={handleReorder}
                  onRemove={handleRemoveBook}
                />
              </>
            )}
          </Box>
        </>
      )}
    </Box>
  );
}
