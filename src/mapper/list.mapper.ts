import type { UUID } from 'node:crypto';
import {
  ApiBookList,
  ApiBookListItem,
  BookList,
  BookListItem,
  DEFAULT_LIST_VISIBILITY,
  UpdateBookListMetaPayload,
  UpdateBookListPayload,
} from '@/domain/list.model';

export function mapApiList(raw: ApiBookList, fallbackOrder = 0): BookList {
  return {
    id: raw.id as UUID,
    name: raw.name,
    description: raw.description,
    visibility: raw.visibility ?? DEFAULT_LIST_VISIBILITY,
    order: raw.order ?? fallbackOrder,
    books: (raw.books ?? []).map((b) => ({ id: b.bookId, order: b.order })),
  };
}

/** Lists without an order keep the position the API returned them in. */
export function mapApiLists(raw: ApiBookList[] | null | undefined): BookList[] {
  return (raw ?? [])
    .map((list, index) => mapApiList(list, index))
    .sort((a, b) => a.order - b.order);
}

/** Returns the lists in the given order, with `order` rewritten to match. */
export function reorderLists(
  lists: BookList[],
  orderedIds: string[]
): BookList[] {
  const byId = new Map(lists.map((list) => [list.id as string, list]));
  return orderedIds
    .map((id) => byId.get(id))
    .filter((list): list is BookList => !!list)
    .map((list, order) => ({ ...list, order }));
}

export function toApiBooks(books: BookListItem[]): ApiBookListItem[] {
  return books.map((b, index) => ({ bookId: b.id, order: b.order ?? index }));
}

export function sortBooksByOrder(books: BookListItem[]): BookListItem[] {
  return books.slice().sort((a, b) => a.order - b.order);
}

/** Builds a full-replacement PATCH body from the current list plus the changed fields. */
export function buildUpdateListPayload(
  list: BookList,
  changes: UpdateBookListMetaPayload & {
    books?: ApiBookListItem[];
    order?: number;
  } = {}
): UpdateBookListPayload {
  return {
    id: list.id,
    name: changes.name ?? list.name,
    description:
      'description' in changes ? changes.description : list.description,
    visibility: changes.visibility ?? list.visibility,
    order: changes.order ?? list.order,
    books: changes.books ?? toApiBooks(list.books),
  };
}
