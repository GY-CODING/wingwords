/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server';
import { catalogue } from '@/server/hardcover/catalogue';
import { GET as getAuthor } from './authors/[id]/route';
import { POST as searchAuthors } from './authors/route';
import { GET as getBook } from './[id]/route';
import { POST as searchBooks } from './route';

jest.mock('@/utils/logger', () => ({
  logger: {
    error: jest.fn(),
    warn: jest.fn(),
    info: jest.fn(),
    debug: jest.fn(),
  },
}));
jest.mock('@/mapper/mapHardcoverAuthorToAuthor', () => ({
  mapRawAuthorToAuthor: (raw: unknown) => ({ author: raw }),
}));

const fetchMock = jest.fn();
const gql = (body: unknown) => new Response(JSON.stringify(body));
const failed = () =>
  new Response('down', { status: 503, statusText: 'Service Unavailable' });
const post = (body: unknown) =>
  new NextRequest('http://localhost/api/hardcover', {
    method: 'POST',
    body: JSON.stringify(body),
  });
const params = (id: string) => ({ params: Promise.resolve({ id }) });
const json = async (response: Response) => [
  response.status,
  await response.json(),
];

beforeEach(() => {
  jest.clearAllMocks();
  catalogue.clear();
  global.fetch = fetchMock;
  process.env.HARDCOVER_API_URL = 'https://hardcover.test/graphql';
  process.env.HARDCOVER_API_TOKEN = 'token';
});

describe('missing credentials', () => {
  it('answers 500 on every route', async () => {
    delete process.env.HARDCOVER_API_TOKEN;
    const req = new NextRequest('http://localhost/x');
    expect((await getBook(req, params('1'))).status).toBe(500);
    expect((await getAuthor(req, params('1'))).status).toBe(500);
    expect((await searchBooks(post({ query: 'x' }))).status).toBe(500);
    expect((await searchAuthors(post({ query: 'x' }))).status).toBe(500);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('GET /api/hardcover/[id]', () => {
  const req = new NextRequest('http://localhost/api/hardcover/1');

  it('maps the book', async () => {
    fetchMock.mockResolvedValue(gql({ data: { books_by_pk: { id: 1 } } }));
    const [status, book] = await json(await getBook(req, params('1')));
    expect(status).toBe(200);
    expect(book).toMatchObject({ id: '1', editions: [] });
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).variables).toEqual({
      id: 1,
    });
  });

  it('rejects a missing id', async () => {
    expect((await getBook(req, params(''))).status).toBe(400);
  });

  it('answers 404 for an unknown book', async () => {
    fetchMock.mockResolvedValue(gql({ data: {} }));
    expect((await getBook(req, params('1'))).status).toBe(404);
    fetchMock.mockResolvedValue(gql({}));
    expect((await getBook(req, params('1'))).status).toBe(404);
  });

  it.each([
    ['an HTTP error', failed(), 'Hardcover API failed: Service Unavailable'],
    [
      'an HTTP error without text',
      new Response('', { status: 429 }),
      'Hardcover API failed: 429',
    ],
    ['a GraphQL error', gql({ errors: [{ message: 'bad' }] }), 'bad'],
    ['an empty GraphQL error', gql({ errors: [{}] }), 'GraphQL error'],
    ['no GraphQL error', gql({ errors: [] }), 'GraphQL error'],
  ])('answers 500 on %s', async (_, response, message) => {
    fetchMock.mockResolvedValue(response);
    expect(await json(await getBook(req, params('1')))).toEqual([
      500,
      { error: message },
    ]);
  });

  it('reports a thrown non-error', async () => {
    fetchMock.mockRejectedValue('offline');
    expect(await json(await getBook(req, params('1')))).toEqual([
      500,
      { error: 'Unknown error' },
    ]);
  });
});

describe('GET /api/hardcover/authors/[id]', () => {
  const req = new NextRequest('http://localhost/api/hardcover/authors/1');

  it('maps the author', async () => {
    fetchMock.mockResolvedValue(gql({ data: { authors: [{ id: 7 }] } }));
    expect(await json(await getAuthor(req, params('7')))).toEqual([
      200,
      { author: { id: 7 } },
    ]);
  });

  it.each(['', 'abc'])('rejects the id %p', async (id) => {
    expect((await getAuthor(req, params(id))).status).toBe(400);
  });

  it('answers 404 for an unknown author', async () => {
    fetchMock.mockResolvedValue(gql({ data: { authors: [] } }));
    expect((await getAuthor(req, params('7'))).status).toBe(404);
    fetchMock.mockResolvedValue(gql({}));
    expect((await getAuthor(req, params('7'))).status).toBe(404);
  });

  it.each([
    [failed(), 'Hardcover API failed: Service Unavailable'],
    [gql({ errors: [{ message: 'bad' }] }), 'bad'],
    [gql({ errors: [] }), 'GraphQL error'],
  ])('answers 500 on upstream errors', async (response, message) => {
    fetchMock.mockResolvedValue(response);
    expect(await json(await getAuthor(req, params('7')))).toEqual([
      500,
      { error: message },
    ]);
  });

  it('reports a thrown non-error', async () => {
    fetchMock.mockRejectedValue(42);
    expect((await json(await getAuthor(req, params('7'))))[1]).toEqual({
      error: 'Unknown error',
    });
  });
});

describe('POST /api/hardcover/authors', () => {
  it.each([{}, { query: '  ' }, { query: 3 }])('rejects %p', async (body) => {
    expect((await searchAuthors(post(body))).status).toBe(400);
  });

  it('reads array results and fills the defaults', async () => {
    fetchMock.mockResolvedValue(
      gql({
        data: {
          search: {
            results: [
              {
                document: {
                  id: 1,
                  name: 'A',
                  image: { url: 'a.jpg' },
                  books_count: 3,
                },
              },
              { id: 2, name: 'B', cached_image: 'b.jpg' },
              { id: 3, name: 'C' },
            ],
          },
        },
      })
    );
    expect(await json(await searchAuthors(post({ query: 'a' })))).toEqual([
      200,
      [
        { id: 1, name: 'A', image: { url: 'a.jpg' }, booksCount: 3 },
        { id: 2, name: 'B', image: { url: 'b.jpg' }, booksCount: 0 },
        { id: 3, name: 'C', image: { url: '' }, booksCount: 0 },
      ],
    ]);
  });

  it('reads hits results', async () => {
    fetchMock.mockResolvedValue(
      gql({
        data: {
          search: {
            results: { hits: [{ document: { id: 1, name: 'A' } }, { id: 2 }] },
          },
        },
      })
    );
    const [, body] = await json(await searchAuthors(post({ query: 'a' })));
    expect(body.map((a: { id: number }) => a.id)).toEqual([1, 2]);
  });

  it('returns nothing when there are no results', async () => {
    fetchMock.mockResolvedValue(gql({ data: { search: { results: {} } } }));
    expect((await json(await searchAuthors(post({ query: 'a' }))))[1]).toEqual(
      []
    );
    fetchMock.mockResolvedValue(gql({}));
    expect((await json(await searchAuthors(post({ query: 'a' }))))[1]).toEqual(
      []
    );
  });

  it.each([
    [failed(), 'Hardcover API failed: Service Unavailable'],
    [gql({ errors: [{ message: 'bad' }] }), 'bad'],
    [gql({ errors: [] }), 'GraphQL error'],
  ])('answers 500 on upstream errors', async (response, message) => {
    fetchMock.mockResolvedValue(response);
    expect(await json(await searchAuthors(post({ query: 'a' })))).toEqual([
      500,
      { error: message },
    ]);
  });

  it('reports a thrown non-error', async () => {
    fetchMock.mockRejectedValue('x');
    expect((await json(await searchAuthors(post({ query: 'a' }))))[1]).toEqual({
      error: 'Unknown error',
    });
  });
});

describe('POST /api/hardcover (search)', () => {
  const idsOf = async (body: unknown) => {
    const [status, books] = await json(await searchBooks(post(body)));
    expect(status).toBe(200);
    return books.map((b: { id: string }) => b.id);
  };

  it('rejects a body without ids or query', async () => {
    expect((await searchBooks(post({ ids: [] }))).status).toBe(400);
  });

  it.each([
    [
      'array results',
      { search: { results: [{ document: { id: 1 } }, { id: 2 }] } },
      ['1', '2'],
    ],
    [
      'hits',
      { search: { results: { hits: [{ document: { id: 1 } }, { id: 2 }] } } },
      ['1', '2'],
    ],
    ['empty results', { search: { results: {} } }, []],
    ['nothing', undefined, []],
  ])('reads %s', async (_, data, expected) => {
    fetchMock.mockResolvedValue(gql({ data }));
    expect(await idsOf({ query: 'dune' })).toEqual(expected);
  });

  it('gives each book only its chosen edition', async () => {
    fetchMock.mockImplementation(async (_, init) =>
      gql({
        data: init.body.includes('GetEditionsByIds')
          ? { editions: [{ id: 10, title: 'Circe (es)' }] }
          : { books: [{ id: 1 }, { id: 2 }] },
      })
    );
    const [, books] = await json(
      await searchBooks(post({ ids: ['2', '1'], editions: { '1': '10' } }))
    );
    expect(books).toMatchObject([
      { id: '2', editions: [] },
      { id: '1', editions: [{ id: 10, title: 'Circe (es)' }] },
    ]);
  });

  it('returns only the covers that exist', async () => {
    fetchMock.mockResolvedValue(
      gql({ data: { books: [{ id: 1, image: { url: 'a.jpg' } }, { id: 2 }] } })
    );
    expect(
      await json(await searchBooks(post({ covers: true, ids: ['1', 'x', 2] })))
    ).toEqual([200, { '1': 'a.jpg' }]);
    expect(JSON.parse(fetchMock.mock.calls[0][1].body).variables).toEqual({
      ids: [1, 2],
    });
  });

  it.each([
    [failed(), 'Hardcover API failed: Service Unavailable'],
    [gql({ errors: [{ message: 'bad' }] }), 'bad'],
    [gql({ errors: [] }), 'GraphQL error'],
  ])('answers 500 when Hardcover fails', async (response, message) => {
    fetchMock.mockResolvedValue(response);
    expect(await json(await searchBooks(post({ query: 'dune' })))).toEqual([
      500,
      { error: message },
    ]);
  });

  it('reports a thrown non-error', async () => {
    fetchMock.mockRejectedValue('offline');
    expect((await json(await searchBooks(post({ query: 'x' }))))[1]).toEqual({
      error: 'Unknown error',
    });
  });
});
