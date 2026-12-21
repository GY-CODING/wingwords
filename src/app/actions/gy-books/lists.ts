'use server';

import {
  BookList,
  CreateBookListPayload,
  DEFAULT_LIST_VISIBILITY,
  UpdateBookListPayload,
} from '@/domain/list.model';
import { mapApiList, mapApiLists } from '@/mapper/list.mapper';
import { listRepository } from '@/server/gy-books/list.repository';
import { logger } from '@/utils/logger';

/** Runs a list call and logs it: `info` when it works, `error` (and rethrow) when not. */
async function logged<T>(
  done: string,
  failed: string,
  data: Record<string, unknown>,
  call: () => Promise<T>,
  extra?: (result: T) => Record<string, unknown>
): Promise<T> {
  try {
    const result = await call();
    logger.info(done, { additionalData: { ...data, ...extra?.(result) } });
    return result;
  } catch (error) {
    logger.error(failed, { additionalData: data }, error);
    throw error;
  }
}

export async function createList(
  payload: CreateBookListPayload
): Promise<BookList> {
  return logged(
    'List created',
    'List could not be created',
    { name: payload.name, visibility: payload.visibility },
    async () =>
      mapApiList(
        await listRepository.create({
          visibility: DEFAULT_LIST_VISIBILITY,
          ...payload,
          books: [],
        })
      ),
    (list) => ({ listId: list.id, order: list.order })
  );
}

export async function updateList(
  payload: UpdateBookListPayload
): Promise<BookList> {
  return logged(
    'List updated',
    'List could not be updated',
    {
      listId: payload.id,
      visibility: payload.visibility,
      books: payload.books?.length,
    },
    async () => mapApiList(await listRepository.update(payload))
  );
}

/** `PATCH /lists/{id}/order`: the only way to change the order among lists. */
export async function moveList(
  listId: string,
  order: number
): Promise<BookList[]> {
  return logged(
    'List moved',
    'List could not be moved',
    { listId, order },
    async () => mapApiLists(await listRepository.move(listId, order)),
    (lists) => ({
      total: lists.length,
      savedOrder: lists.find((l) => l.id === listId)?.order,
    })
  );
}

export async function deleteList(listId: string): Promise<void> {
  return logged('List deleted', 'List could not be deleted', { listId }, () =>
    listRepository.remove(listId)
  );
}

export async function addBookToList(
  listId: string,
  bookId: string
): Promise<BookList> {
  return logged(
    'Book added to list',
    'Book could not be added to list',
    { listId, bookId },
    async () => mapApiList(await listRepository.addBook(listId, bookId))
  );
}

export async function removeBookFromList(
  listId: string,
  bookId: string
): Promise<void> {
  return logged(
    'Book removed from list',
    'Book could not be removed from list',
    { listId, bookId },
    () => listRepository.removeBook(listId, bookId)
  );
}
