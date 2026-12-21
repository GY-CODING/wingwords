import 'server-only';
import {
  AddBookToListRequest,
  BookList,
  CreateBookListRequest,
  UpdateBookListRequest,
} from '@gycoding/nebula';
import { gyBooksClient } from '../http/gyBooksClient';
import { BOOKS_ENDPOINTS } from './endpoints';

export const listRepository = {
  listOwn(): Promise<BookList[]> {
    return gyBooksClient.get<BookList[]>(BOOKS_ENDPOINTS.lists);
  },

  get(listId: string): Promise<BookList> {
    return gyBooksClient.get<BookList>(BOOKS_ENDPOINTS.list(listId));
  },

  create(list: CreateBookListRequest): Promise<BookList> {
    return gyBooksClient.post<BookList>(BOOKS_ENDPOINTS.lists, { body: list });
  },

  /** Partial update; the back keeps what is missing and ignores `order`. */
  update(list: UpdateBookListRequest): Promise<BookList> {
    return gyBooksClient.patch<BookList>(BOOKS_ENDPOINTS.lists, { body: list });
  },

  /** Moves the list to `order` (0 = first) and returns all of them reindexed. */
  move(listId: string, order: number): Promise<BookList[]> {
    return gyBooksClient.patch<BookList[]>(BOOKS_ENDPOINTS.listOrder(listId), {
      body: { order },
    });
  },

  remove(listId: string): Promise<void> {
    return gyBooksClient.delete(BOOKS_ENDPOINTS.list(listId));
  },

  addBook(listId: string, bookId: string): Promise<BookList> {
    const body: AddBookToListRequest = { bookId };
    return gyBooksClient.post<BookList>(BOOKS_ENDPOINTS.listBooks(listId), {
      body,
    });
  },

  removeBook(listId: string, bookId: string): Promise<void> {
    return gyBooksClient.delete(BOOKS_ENDPOINTS.listBook(listId, bookId));
  },
};
