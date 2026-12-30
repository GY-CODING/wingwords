/**
 * @jest-environment node
 */
import { logger } from '@/utils/logger';
import { POST as searchBooks } from '@/app/api/hardcover/route';
import { GET as getBook } from '@/app/api/hardcover/[id]/route';
import { POST as searchAuthors } from '@/app/api/hardcover/authors/route';
import { GET as getAuthor } from '@/app/api/hardcover/authors/[id]/route';
import fetchAuthorById from './fetchAuthorById';
import fetchBookById from './fetchBookById';
import queryAuthors from './queryAuthors';
import queryBooks from './queryBooks';

jest.mock('@/utils/logger', () => ({ logger: { error: jest.fn() } }));

jest.mock('@/app/api/hardcover/route', () => ({ POST: jest.fn() }));
jest.mock('@/app/api/hardcover/[id]/route', () => ({ GET: jest.fn() }));
jest.mock('@/app/api/hardcover/authors/route', () => ({ POST: jest.fn() }));
jest.mock('@/app/api/hardcover/authors/[id]/route', () => ({
  GET: jest.fn(),
}));

const sent = async (handler: unknown) =>
  (handler as jest.Mock).mock.calls[0][0].json();
const ok = (body: unknown) => new Response(JSON.stringify(body));
const fail = (status = 500) => new Response('nope', { status });

beforeEach(() => {
  jest.clearAllMocks();
  global.fetch = jest.fn();
});

describe('fetchAuthorById', () => {
  it('reads the author without going through HTTP', async () => {
    (getAuthor as jest.Mock).mockResolvedValue(ok({ id: 1 }));
    await expect(fetchAuthorById(1)).resolves.toEqual({ id: 1 });
    const [, { params }] = (getAuthor as jest.Mock).mock.calls[0];
    await expect(params).resolves.toEqual({ id: '1' });
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('returns null for an unknown author without logging', async () => {
    (getAuthor as jest.Mock).mockResolvedValue(fail(404));
    await expect(fetchAuthorById(1)).resolves.toBeNull();
    expect(logger.error).not.toHaveBeenCalled();
  });

  it('logs and returns null on other errors', async () => {
    (getAuthor as jest.Mock).mockResolvedValue(fail());
    await expect(fetchAuthorById(1)).resolves.toBeNull();
    expect(logger.error).toHaveBeenCalled();
  });
});

describe('fetchBookById', () => {
  it('returns the mapped book', async () => {
    (getBook as jest.Mock).mockResolvedValue(ok({ id: '7' }));
    await expect(fetchBookById('7')).resolves.toEqual({ id: '7' });
    const [, { params }] = (getBook as jest.Mock).mock.calls[0];
    await expect(params).resolves.toEqual({ id: '7' });
  });

  it('throws with the upstream status', async () => {
    (getBook as jest.Mock).mockResolvedValue(fail(502));
    await expect(fetchBookById('7')).rejects.toThrow(
      'Failed to fetch books: HTTP error! status: 502 - nope'
    );
  });
});

describe('queryAuthors', () => {
  it('posts the query', async () => {
    (searchAuthors as jest.Mock).mockResolvedValue(ok([{ id: 1 }]));
    await expect(queryAuthors('le guin')).resolves.toEqual([{ id: 1 }]);
    expect(await sent(searchAuthors)).toEqual({
      query: 'le guin',
    });
  });

  it('throws on errors, so the page can say so', async () => {
    (searchAuthors as jest.Mock).mockResolvedValue(fail());
    await expect(queryAuthors('x')).rejects.toThrow('500');
  });
});

describe('queryBooks', () => {
  const form = (title: string) => {
    const data = new FormData();
    data.set('title', title);
    return data;
  };

  it('puts the books with a series first', async () => {
    (searchBooks as jest.Mock).mockResolvedValue(
      ok([
        { id: 'a', series: [] },
        { id: 'b', series: [{ id: 1 }] },
        { id: 'c' },
        { id: 'd', series: [{ id: 2 }] },
      ])
    );
    const books = await queryBooks(form('dune'));
    expect(books.map((b) => b.id)).toEqual(['b', 'd', 'a', 'c']);
    expect(await sent(searchBooks)).toEqual({
      query: 'dune',
    });
  });

  it.each([
    [[{ id: 'a' }, { id: 'b', series: [{ id: 1 }] }]],
    [[{ id: 'b', series: [{ id: 1 }] }, { id: 'a' }]],
  ])('sorts two books either way round', async (data) => {
    (searchBooks as jest.Mock).mockResolvedValue(ok(data));
    const books = await queryBooks(form('x'));
    expect(books.map((b) => b.id)).toEqual(['b', 'a']);
  });

  it('throws when the search fails', async () => {
    (searchBooks as jest.Mock).mockResolvedValue(fail(500));
    await expect(queryBooks(form('x'))).rejects.toThrow(
      'Failed to fetch books: HTTP error! status: 500'
    );
  });
});
