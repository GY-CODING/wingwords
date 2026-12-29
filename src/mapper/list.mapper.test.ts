import { UUID } from 'crypto';
import { ApiBookList, BookList, EListVisibility } from '@/domain/list.model';
import {
  buildUpdateListPayload,
  mapApiList,
  mapApiLists,
  reorderLists,
  sortBooksByOrder,
  toApiBooks,
} from './list.mapper';

const LIST_ID = '0b6c1f9e-2f4a-4f7e-9b1a-1c2d3e4f5a6b' as UUID;

const apiList: ApiBookList = {
  id: LIST_ID,
  name: 'Cosmere',
  description: 'Brandon Sanderson',
  visibility: EListVisibility.PUBLIC,
  books: [
    { bookId: '369692', order: 1 },
    { bookId: '374131', order: 0 },
  ],
};

const list: BookList = {
  id: LIST_ID,
  name: 'Cosmere',
  description: 'Brandon Sanderson',
  visibility: EListVisibility.PRIVATE,
  order: 0,
  books: [
    { id: '374131', order: 0 },
    { id: '369692', order: 1 },
  ],
};

describe('mapApiList', () => {
  it('maps books[].bookId to books[].id and keeps visibility', () => {
    expect(mapApiList(apiList)).toEqual({
      id: LIST_ID,
      name: 'Cosmere',
      description: 'Brandon Sanderson',
      visibility: EListVisibility.PUBLIC,
      order: 0,
      books: [
        { id: '369692', order: 1 },
        { id: '374131', order: 0 },
      ],
    });
  });

  it('treats a list without visibility as private', () => {
    const withoutVisibility: ApiBookList = {
      ...apiList,
      visibility: undefined,
    };
    expect(mapApiList(withoutVisibility).visibility).toBe(
      EListVisibility.PRIVATE
    );
  });

  it('returns an empty books array when the API omits books', () => {
    expect(mapApiList({ id: LIST_ID, name: 'Empty' }).books).toEqual([]);
  });
});

describe('mapApiLists', () => {
  it('returns an empty array for a missing payload', () => {
    expect(mapApiLists(undefined)).toEqual([]);
    expect(mapApiLists(null)).toEqual([]);
  });

  it('maps every list', () => {
    expect(mapApiLists([apiList, apiList])).toHaveLength(2);
  });
});

describe('sortBooksByOrder', () => {
  it('sorts by order without mutating the input', () => {
    const books = [
      { id: 'b', order: 2 },
      { id: 'a', order: 1 },
    ];
    expect(sortBooksByOrder(books).map((b) => b.id)).toEqual(['a', 'b']);
    expect(books[0].id).toBe('b');
  });
});

describe('buildUpdateListPayload', () => {
  it('always sends the full list so the API does not wipe books', () => {
    expect(buildUpdateListPayload(list)).toEqual({
      id: LIST_ID,
      name: 'Cosmere',
      description: 'Brandon Sanderson',
      visibility: EListVisibility.PRIVATE,
      order: 0,
      books: [
        { bookId: '374131', order: 0 },
        { bookId: '369692', order: 1 },
      ],
    });
  });

  it('applies only the changed fields', () => {
    const payload = buildUpdateListPayload(list, {
      visibility: EListVisibility.PUBLIC,
    });
    expect(payload.visibility).toBe(EListVisibility.PUBLIC);
    expect(payload.name).toBe('Cosmere');
    expect(payload.books).toHaveLength(2);
  });

  it('lets the description be cleared explicitly', () => {
    expect(
      buildUpdateListPayload(list, { description: undefined }).description
    ).toBeUndefined();
  });

  it('uses the given books order when reordering', () => {
    const books = [
      { bookId: '369692', order: 0 },
      { bookId: '374131', order: 1 },
    ];
    expect(buildUpdateListPayload(list, { books }).books).toBe(books);
  });
});

describe('list order', () => {
  const second = '1b6c1f9e-2f4a-4f7e-9b1a-1c2d3e4f5a6b' as UUID;

  it('sorts lists by order', () => {
    const lists = mapApiLists([
      { ...apiList, order: 1 },
      { ...apiList, id: second, order: 0 },
    ]);
    expect(lists.map((l) => l.id)).toEqual([second, LIST_ID]);
  });

  it('keeps the API position for lists without order', () => {
    const lists = mapApiLists([apiList, { ...apiList, id: second }]);
    expect(lists.map((l) => l.order)).toEqual([0, 1]);
  });

  it('rewrites order to match the new position', () => {
    const lists = [list, { ...list, id: second, order: 1 }];
    expect(
      reorderLists(lists, [second, LIST_ID]).map((l) => [l.id, l.order])
    ).toEqual([
      [second, 0],
      [LIST_ID, 1],
    ]);
  });

  it('sends the order in the update payload', () => {
    expect(buildUpdateListPayload(list, { order: 3 }).order).toBe(3);
  });
});

describe('list mapper fallbacks', () => {
  it('numbers books without an order by position', () => {
    expect(toApiBooks([{ id: 'a', order: 5 }, { id: 'b' }] as never)).toEqual([
      { bookId: 'a', order: 5 },
      { bookId: 'b', order: 1 },
    ]);
  });

  it('keeps the current name when the change has none', () => {
    expect(buildUpdateListPayload(list, { name: 'Nuevo' }).name).toBe('Nuevo');
    expect(buildUpdateListPayload(list).name).toBe(list.name);
  });
});
