/**
 * @jest-environment node
 */
import { logger } from '@/utils/logger';
import fetchAuthorById from './fetchAuthorById';
import fetchBookById from './fetchBookById';
import queryAuthors from './queryAuthors';
import queryBooks from './queryBooks';

jest.mock('@/utils/logger', () => ({ logger: { error: jest.fn() } }));

const fetchMock = jest.fn();
const ok = (body: unknown) => new Response(JSON.stringify(body));
const fail = (status = 500) => new Response('nope', { status });

beforeEach(() => {
  jest.clearAllMocks();
  global.fetch = fetchMock;
  delete process.env.NEXT_PUBLIC_BASE_URL;
});

describe('fetchAuthorById', () => {
  it('reads the author from the app API', async () => {
    process.env.NEXT_PUBLIC_BASE_URL = 'https://ww.test';
    fetchMock.mockResolvedValue(ok({ id: 1 }));
    await expect(fetchAuthorById(1)).resolves.toEqual({ id: 1 });
    expect(fetchMock.mock.calls[0][0]).toBe(
      'https://ww.test/api/hardcover/authors/1'
    );
  });

  it('returns null for an unknown author without logging', async () => {
    fetchMock.mockResolvedValue(fail(404));
    await expect(fetchAuthorById(1)).resolves.toBeNull();
    expect(logger.error).not.toHaveBeenCalled();
  });

  it('logs and returns null on other errors', async () => {
    fetchMock.mockResolvedValue(fail());
    await expect(fetchAuthorById(1)).resolves.toBeNull();
    expect(logger.error).toHaveBeenCalled();
  });
});

describe('fetchBookById', () => {
  it('returns the mapped book', async () => {
    fetchMock.mockResolvedValue(ok({ id: '7' }));
    await expect(fetchBookById('7')).resolves.toEqual({ id: '7' });
    expect(fetchMock.mock.calls[0][0]).toBe(
      'http://localhost:3001/api/hardcover/7'
    );
  });

  it('throws with the upstream status', async () => {
    fetchMock.mockResolvedValue(fail(502));
    await expect(fetchBookById('7')).rejects.toThrow(
      'Failed to fetch books: HTTP error! status: 502 - nope'
    );
  });
});

describe('queryAuthors', () => {
  it('posts the query', async () => {
    process.env.NEXT_PUBLIC_BASE_URL = 'https://ww.test';
    fetchMock.mockResolvedValue(ok([{ id: 1 }]));
    await expect(queryAuthors('le guin')).resolves.toEqual([{ id: 1 }]);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      query: 'le guin',
    });
  });

  it('returns an empty list on errors', async () => {
    fetchMock.mockResolvedValue(fail());
    await expect(queryAuthors('x')).resolves.toEqual([]);
  });
});

describe('queryBooks', () => {
  const form = (title: string) => {
    const data = new FormData();
    data.set('title', title);
    return data;
  };

  it('puts the books with a series first', async () => {
    process.env.NEXT_PUBLIC_BASE_URL = 'https://ww.test';
    fetchMock.mockResolvedValue(
      ok([
        { id: 'a', series: [] },
        { id: 'b', series: [{ id: 1 }] },
        { id: 'c' },
        { id: 'd', series: [{ id: 2 }] },
      ])
    );
    const books = await queryBooks(form('dune'));
    expect(books.map((b) => b.id)).toEqual(['b', 'd', 'a', 'c']);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body)).toEqual({
      query: 'dune',
    });
  });

  it.each([
    [[{ id: 'a' }, { id: 'b', series: [{ id: 1 }] }]],
    [[{ id: 'b', series: [{ id: 1 }] }, { id: 'a' }]],
  ])('sorts two books either way round', async (data) => {
    fetchMock.mockResolvedValue(ok(data));
    const books = await queryBooks(form('x'));
    expect(books.map((b) => b.id)).toEqual(['b', 'a']);
  });

  it('throws when the search fails', async () => {
    fetchMock.mockResolvedValue(fail(500));
    await expect(queryBooks(form('x'))).rejects.toThrow(
      'Failed to fetch books: HTTP error! status: 500'
    );
  });
});
