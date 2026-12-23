'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Container, IconButton, Tooltip, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import CheckIcon from '@mui/icons-material/Check';
import IosShareIcon from '@mui/icons-material/IosShare';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';
import FormatListBulletedIcon from '@mui/icons-material/FormatListBulleted';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { lora } from '@/utils/fonts/fonts';
import { useTranslation } from '@/hooks/useTranslation';
import { UseListReturn } from '@/hooks/useList';
import {
  BookList,
  EListVisibility,
  UpdateBookListMetaPayload,
} from '@/domain/list.model';
import { listShareUrl } from '@/utils/shareLinks';
import { sortBooksByOrder } from '@/mapper/list.mapper';
import { DonutChart } from '@/app/components/atoms/DonutChart';
import { ListVisibilityBadge } from '@/app/components/atoms/ListVisibilityBadge';
import { AddBookSearch } from '../AddBookSearch/AddBookSearch';
import { DeleteListDialog } from '../DeleteListDialog/DeleteListDialog';
import { ListDetailSkeleton } from '../ListDetailSkeleton/ListDetailSkeleton';
import { ListMetaEditor } from '../ListMetaEditor/ListMetaEditor';
import { SortableBooksGrid } from '../SortableBooksGrid/SortableBooksGrid';
import { useListItems } from '../../hooks/useListItems';
import { EnrichedItem } from '../listDetail.types';
import { bigPage } from '@/utils/layout/bigScreen';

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
    <Container
      maxWidth="lg"
      sx={{
        pt: { xs: 3, md: 5 },
        pb: 8,
        px: { xs: 2, sm: 3, md: 4 },
        minHeight: '100vh',
        ...bigPage('86%', 100),
      }}
    >
      {/* Back + delete */}
      <Box
        sx={{
          mb: 3,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <IconButton
          component={Link}
          href={backHref}
          sx={{
            color: 'rgba(255,255,255,0.45)',
            gap: 0.5,
            borderRadius: '9px',
            px: 1.5,
            '&:hover': { color: '#fff', background: 'rgba(255,255,255,0.06)' },
          }}
        >
          <ArrowBackIcon fontSize="small" />
          <Typography sx={{ fontFamily: lora.style.fontFamily, fontSize: 13 }}>
            {t('profile.nav.lists')}
          </Typography>
        </IconButton>

        <Box sx={{ display: 'flex', gap: 1 }}>
          {list && ownerProfileId && (
            <Tooltip
              title={
                !isPublic
                  ? t('lists.detail.share.private')
                  : isCopied
                    ? t('lists.detail.share.copied')
                    : t('lists.detail.share')
              }
            >
              {/* The span keeps the tooltip working while the button is disabled. */}
              <span>
                <IconButton
                  aria-label={t('lists.detail.share')}
                  onClick={share}
                  disabled={!canShare}
                  sx={{
                    color: isCopied ? '#34d399' : 'rgba(192,132,252,0.85)',
                    borderRadius: '9px',
                    border: `1px solid ${isCopied ? 'rgba(52,211,153,0.35)' : 'rgba(168,85,247,0.25)'}`,
                    '&:hover': {
                      color: isCopied ? '#34d399' : '#fff',
                      background: 'rgba(147,51,234,0.12)',
                      borderColor: 'rgba(168,85,247,0.5)',
                    },
                    '&.Mui-disabled': {
                      color: 'rgba(255,255,255,0.25)',
                      borderColor: 'rgba(255,255,255,0.08)',
                    },
                  }}
                >
                  {isCopied ? (
                    <CheckIcon fontSize="small" />
                  ) : (
                    <IosShareIcon fontSize="small" />
                  )}
                </IconButton>
              </span>
            </Tooltip>
          )}
          {canEdit && list && (
            <IconButton
              aria-label={t('lists.detail.delete-list')}
              onClick={() => setShowDeleteConfirm(true)}
              sx={{
                color: 'rgba(239,68,68,0.6)',
                borderRadius: '9px',
                border: '1px solid rgba(239,68,68,0.2)',
                '&:hover': {
                  color: '#ef4444',
                  background: 'rgba(239,68,68,0.08)',
                  borderColor: 'rgba(239,68,68,0.4)',
                },
              }}
            >
              <DeleteOutlineIcon fontSize="small" />
            </IconButton>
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
        <Box sx={{ textAlign: 'center', py: 10 }}>
          <FormatListBulletedIcon
            sx={{ fontSize: 48, color: 'rgba(255,255,255,0.12)', mb: 2 }}
          />
          <Typography
            sx={{
              fontFamily: lora.style.fontFamily,
              color: 'rgba(255,255,255,0.35)',
            }}
          >
            {t('lists.detail.not-found')}
          </Typography>
        </Box>
      ) : (
        <>
          {/* Header */}
          <Box sx={{ mb: 3 }}>
            {isEditing ? (
              <ListMetaEditor
                initialName={list.name}
                initialDescription={list.description}
                onSave={handleSaveMeta}
                onCancel={() => setIsEditing(false)}
              />
            ) : (
              /* View mode */
              <Box>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 1,
                    mb: 0.5,
                  }}
                >
                  <FormatListBulletedIcon
                    sx={{ color: '#a855f7', fontSize: 22, flexShrink: 0 }}
                  />
                  <Typography
                    variant="h4"
                    sx={{
                      fontFamily: lora.style.fontFamily,
                      fontWeight: 800,
                      color: '#fff',
                      fontSize: { xs: 22, md: 28 },
                    }}
                  >
                    {list.name}
                  </Typography>
                  {canEdit && (
                    <IconButton
                      aria-label={t('lists.detail.edit-meta')}
                      onClick={() => setIsEditing(true)}
                      size="small"
                      sx={{
                        ml: 0.5,
                        color: 'rgba(255,255,255,0.2)',
                        '&:hover': {
                          color: '#c084fc',
                          background: 'rgba(168,85,247,0.1)',
                        },
                      }}
                    >
                      <EditIcon sx={{ fontSize: 15 }} />
                    </IconButton>
                  )}
                  {owner && (
                    <ListVisibilityBadge
                      visibility={list.visibility}
                      onToggle={owner.setVisibility}
                    />
                  )}
                </Box>

                {list.description && (
                  <Typography
                    sx={{
                      fontFamily: lora.style.fontFamily,
                      color: 'rgba(255,255,255,0.4)',
                      fontSize: 13,
                      lineHeight: 1.6,
                      maxWidth: 560,
                      mb: 0.5,
                    }}
                  >
                    {list.description}
                  </Typography>
                )}

                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                    flexWrap: 'wrap',
                  }}
                >
                  <Typography
                    sx={{
                      fontFamily: lora.style.fontFamily,
                      fontSize: 12,
                      color: 'rgba(255,255,255,0.22)',
                    }}
                  >
                    {sortedItems.length === 1
                      ? t('lists.card.books', { count: sortedItems.length })
                      : t('lists.card.books.plural', {
                          count: sortedItems.length,
                        })}
                    {canEdit && sortedItems.length > 1 && (
                      <Typography
                        component="span"
                        sx={{
                          ml: 1.5,
                          color: 'rgba(255,255,255,0.15)',
                          fontSize: 11,
                        }}
                      >
                        · {t('lists.detail.drag-to-reorder')}
                      </Typography>
                    )}
                  </Typography>

                  {list.books.length > 0 && (
                    <Box
                      sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}
                    >
                      <DonutChart percent={readPercent} size={28} />
                      <Typography
                        sx={{
                          fontFamily: lora.style.fontFamily,
                          fontSize: 12,
                          color: 'rgba(255,255,255,0.22)',
                        }}
                      >
                        {t('lists.card.read', {
                          done: readCount,
                          total: list.books.length,
                        })}
                      </Typography>
                    </Box>
                  )}

                  {canEdit && (
                    <Box
                      onClick={() => {
                        setShowSearch((s) => !s);
                        setTimeout(
                          () =>
                            searchRef.current?.querySelector('input')?.focus(),
                          50
                        );
                      }}
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 0.5,
                        cursor: 'pointer',
                        borderRadius: '8px',
                        px: 1,
                        py: 0.5,
                        border: showSearch
                          ? '1px solid rgba(168,85,247,0.4)'
                          : '1px solid rgba(255,255,255,0.1)',
                        background: showSearch
                          ? 'rgba(168,85,247,0.1)'
                          : 'rgba(255,255,255,0.03)',
                        color: showSearch
                          ? '#c084fc'
                          : 'rgba(255,255,255,0.35)',
                        transition: 'all 0.15s ease',
                        '&:hover': {
                          borderColor: 'rgba(168,85,247,0.4)',
                          color: '#c084fc',
                          background: 'rgba(168,85,247,0.08)',
                        },
                      }}
                    >
                      <AddIcon sx={{ fontSize: 14 }} />
                      <Typography
                        sx={{
                          fontFamily: lora.style.fontFamily,
                          fontSize: 12,
                          fontWeight: 600,
                        }}
                      >
                        {t('lists.detail.add-books')}
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Box>
            )}

            {/* Search panel */}
            {canEdit && showSearch && (
              <Box ref={searchRef} sx={{ maxWidth: 520 }}>
                <AddBookSearch
                  existingIds={existingIds}
                  libraryBookIds={libraryBookIds}
                  onAdd={handleAddBook}
                />
              </Box>
            )}
          </Box>

          {/* Grid */}
          {sortedItems.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 8 }}>
              <Typography
                sx={{
                  fontFamily: lora.style.fontFamily,
                  color: 'rgba(255,255,255,0.28)',
                  fontSize: 14,
                }}
              >
                {t('lists.detail.empty')}
              </Typography>
            </Box>
          ) : (
            <SortableBooksGrid
              items={sortedItems}
              canEdit={canEdit}
              onReorder={handleReorder}
              onRemove={handleRemoveBook}
            />
          )}
        </>
      )}
    </Container>
  );
}
