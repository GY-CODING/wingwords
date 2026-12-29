import {
  BookList as GyBooksList,
  BookListEntry,
  EListVisibility,
  UpdateBookListRequest,
} from '@gycoding/nebula';
import type { UUID } from 'node:crypto';

export { EListVisibility } from '@gycoding/nebula';
export type ApiBookListItem = BookListEntry;
export type UpdateBookListPayload = UpdateBookListRequest;

export const DEFAULT_LIST_VISIBILITY = EListVisibility.PRIVATE;

/**
 * List as the back sends it. `visibility`, `order` and `books` are optional
 * because lists saved before those fields existed may lack them.
 */
export type ApiBookList = Omit<GyBooksList, 'visibility' | 'order' | 'books'> &
  Partial<Pick<GyBooksList, 'visibility' | 'order' | 'books'>>;

/** A book of a list, keyed by the Hardcover book id. */
export interface BookListItem {
  id: string;
  order: number;
  title?: string;
  coverUrl?: string;
}

/** List as the UI uses it (books keyed by `id`, defaults applied). */
export interface BookList {
  id: UUID;
  name: string;
  description?: string;
  visibility: EListVisibility;
  /** Position among the owner's lists (0 = first). */
  order: number;
  books: BookListItem[];
}

export interface CreateBookListPayload {
  name: string;
  description?: string;
  visibility?: EListVisibility;
}

export interface UpdateBookListMetaPayload {
  name?: string;
  description?: string;
  visibility?: EListVisibility;
}
