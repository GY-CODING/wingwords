'use server';

import {
  BookList,
  CreateBookListPayload,
  DEFAULT_LIST_VISIBILITY,
  UpdateBookListPayload,
} from '@/domain/list.model';
import { mapApiList } from '@/mapper/list.mapper';
import { listRepository } from '@/server/gy-books/list.repository';

export async function createList(
  payload: CreateBookListPayload
): Promise<BookList> {
  return mapApiList(
    await listRepository.create({
      visibility: DEFAULT_LIST_VISIBILITY,
      ...payload,
      books: [],
    })
  );
}

export async function updateList(
  payload: UpdateBookListPayload
): Promise<BookList> {
  return mapApiList(await listRepository.update(payload));
}

export async function deleteList(listId: string): Promise<void> {
  await listRepository.remove(listId);
}

export async function addBookToList(
  listId: string,
  bookId: string
): Promise<BookList> {
  return mapApiList(await listRepository.addBook(listId, bookId));
}

export async function removeBookFromList(
  listId: string,
  bookId: string
): Promise<void> {
  await listRepository.removeBook(listId, bookId);
}
