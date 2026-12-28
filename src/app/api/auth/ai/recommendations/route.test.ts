/**
 * @jest-environment node
 */
import { NextRequest } from 'next/server';
import { auth0 } from '@/lib/auth0';
import {
  streamBookRecommendations,
  streamDiscoverRecommendations,
} from '@/lib/gemini/geminiService';
import { POST } from './route';

jest.mock('@/lib/auth0', () => ({ auth0: { getSession: jest.fn() } }));
jest.mock('@/utils/logger', () => ({ logger: { error: jest.fn() } }));
jest.mock('@/lib/gemini/geminiService', () => ({
  streamBookRecommendations: jest.fn(),
  streamDiscoverRecommendations: jest.fn(),
}));

const getSession = auth0.getSession as jest.Mock;
const recommend = streamBookRecommendations as jest.Mock;
const discover = streamDiscoverRecommendations as jest.Mock;
const fetchMock = jest.fn();

async function* chunks(...parts: string[]) {
  for (const part of parts) yield part;
}
async function* failing() {
  yield 'Hola';
  throw new Error('quota');
}

const post = (body: unknown) =>
  new NextRequest('http://localhost/api/auth/ai/recommendations', {
    method: 'POST',
    body: JSON.stringify(body),
  });

/** Library of each profile from GY Books, titles from Hardcover. */
function mockApis(
  libraries: Record<string, unknown>,
  titles: unknown = {
    data: {
      books: [
        {
          id: 1,
          title: 'Dune',
          contributions: [{ author: { name: 'Herbert' } }],
        },
        { id: 2 },
      ],
    },
  }
) {
  fetchMock.mockImplementation(async (url: string) => {
    const match = /\/books\/([^/]+)\/list/.exec(url);
    if (match) {
      const library = libraries[match[1]];
      if (library instanceof Error) throw library;
      if (library === 'fail') return new Response('', { status: 500 });
      return new Response(JSON.stringify(library ?? []));
    }
    if (titles === 'fail') return new Response('', { status: 500 });
    if (titles instanceof Error) throw titles;
    return new Response(JSON.stringify(titles));
  });
}

let uid = 0;
const nextUser = () => `user-${++uid}`;

beforeEach(() => {
  jest.clearAllMocks();
  global.fetch = fetchMock;
  process.env.GY_API = '"https://api.test"';
  process.env.HARDCOVER_API_URL = 'https://hardcover.test';
  process.env.HARDCOVER_API_TOKEN = 'token';
  getSession.mockResolvedValue({
    user: { sub: 'auth0|1' },
    tokenSet: { idToken: 'id-token' },
  });
  recommend.mockImplementation(() => chunks('Lee ', 'Dune'));
  discover.mockImplementation(() => chunks('Prueba ', 'Hyperion'));
});

describe('POST /api/auth/ai/recommendations', () => {
  it('needs a session', async () => {
    getSession.mockResolvedValue(null);
    expect((await POST(post({}))).status).toBe(401);
  });

  it('needs GY_API', async () => {
    delete process.env.GY_API;
    expect((await POST(post({ mode: 'discover' }))).status).toBe(500);
  });

  it('answers 500 when something throws', async () => {
    getSession.mockRejectedValue(new Error('auth down'));
    expect((await POST(post({}))).status).toBe(500);
  });

  it('streams the recommendations for a friend library', async () => {
    const target = nextUser();
    const current = nextUser();
    mockApis({
      [target]: [
        { id: '1', userData: { rating: 5, status: 'READ' } },
        { id: '2', userData: {} },
        { id: '3' },
      ],
      [current]: [{ id: '1' }],
    });
    const history = Array.from({ length: 10 }, (_, i) => ({
      role: 'user',
      text: `q${i}`,
    }));

    const response = await POST(
      post({
        targetUserId: target,
        currentUserId: current,
        targetUserName: 'Ana',
        question: '¿Qué leo?',
        history,
        language: 'es',
      })
    );

    expect(response.headers.get('Content-Type')).toContain('text/plain');
    await expect(response.text()).resolves.toBe('Lee Dune');
    const input = recommend.mock.calls[0][0];
    expect(input.targetUserName).toBe('Ana');
    expect(input.history).toHaveLength(8);
    expect(input.targetUserBooks).toEqual([
      { id: '1', title: 'Dune', author: 'Herbert', rating: 5, status: 'READ' },
      { id: '2', title: 'Unknown Title', author: 'Unknown Author' },
    ]);
    const libraryCalls = fetchMock.mock.calls.filter(([url]) =>
      String(url).includes('/list')
    );
    const auth = (id: string) =>
      libraryCalls.find(([url]) => url.includes(id))[1].headers.Authorization;
    expect(auth(target)).toBeUndefined();
    expect(auth(current)).toBe('Bearer id-token');
  });

  it('needs both profiles in recommend mode', async () => {
    expect((await POST(post({ currentUserId: 'x' }))).status).toBe(400);
  });

  it('uses a default name, no token and caches the libraries', async () => {
    getSession.mockResolvedValue({ user: { sub: 'auth0|1' } });
    const target = nextUser();
    const current = nextUser();
    mockApis({ [target]: [{ id: '1' }], [current]: [] });
    const body = { targetUserId: target, currentUserId: current };

    await (await POST(post(body))).text();
    await (await POST(post(body))).text();

    expect(recommend.mock.calls[0][0].targetUserName).toBe('this user');
    const libraryCalls = fetchMock.mock.calls.filter(([url]) =>
      String(url).includes('/list')
    );
    expect(libraryCalls).toHaveLength(2);
    expect(libraryCalls[1][1].headers.Authorization).toBeUndefined();
  });

  it('refetches a library after the cache expires', async () => {
    const now = jest.spyOn(Date, 'now').mockReturnValue(0);
    const current = nextUser();
    mockApis({ [current]: [] });
    await (
      await POST(post({ mode: 'discover', currentUserId: current }))
    ).text();
    now.mockReturnValue(6 * 60 * 1000);
    await (
      await POST(post({ mode: 'discover', currentUserId: current }))
    ).text();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    now.mockRestore();
  });

  it('ends the stream with an error marker when Gemini fails', async () => {
    recommend.mockImplementation(() => failing());
    mockApis({});
    const response = await POST(
      post({ targetUserId: nextUser(), currentUserId: nextUser() })
    );
    await expect(response.text()).resolves.toBe('Hola\n\n[ERROR]');
  });

  it('streams discover recommendations from the own library', async () => {
    const current = nextUser();
    mockApis({ [current]: [{ id: '1' }] });
    const response = await POST(
      post({ mode: 'discover', currentUserId: current, question: 'Más' })
    );
    await expect(response.text()).resolves.toBe('Prueba Hyperion');
    expect(discover.mock.calls[0][0]).toMatchObject({
      currentUserBooks: [{ id: '1', title: 'Dune', author: 'Herbert' }],
      userQuestion: 'Más',
    });
  });

  it('needs the own profile in discover mode', async () => {
    expect((await POST(post({ mode: 'discover' }))).status).toBe(400);
  });

  it('ends a discover stream with an error marker', async () => {
    discover.mockImplementation(() => failing());
    mockApis({});
    const response = await POST(
      post({ mode: 'discover', currentUserId: nextUser() })
    );
    await expect(response.text()).resolves.toBe('Hola\n\n[ERROR]');
  });

  it.each([
    ['the library fails', 'fail'],
    ['the library throws', new Error('down')],
    ['the library is not a list', { items: [] }],
  ])('works with no books when %s', async (_, library) => {
    const current = nextUser();
    mockApis({ [current]: library });
    await (
      await POST(post({ mode: 'discover', currentUserId: current }))
    ).text();
    expect(discover.mock.calls[0][0].currentUserBooks).toEqual([]);
  });

  it.each([
    ['Hardcover fails', 'fail'],
    ['Hardcover throws', new Error('down')],
    ['Hardcover answers nothing', {}],
    ['Hardcover answers null', null],
  ])('skips the titles when %s', async (_, titles) => {
    const current = nextUser();
    mockApis({ [current]: [{ id: '1' }] }, titles);
    await (
      await POST(post({ mode: 'discover', currentUserId: current }))
    ).text();
    expect(discover.mock.calls[0][0].currentUserBooks).toEqual([]);
  });

  it('skips Hardcover without credentials or numeric ids', async () => {
    const withoutToken = nextUser();
    mockApis({ [withoutToken]: [{ id: '1' }] });
    delete process.env.HARDCOVER_API_TOKEN;
    await (
      await POST(post({ mode: 'discover', currentUserId: withoutToken }))
    ).text();
    process.env.HARDCOVER_API_TOKEN = 'token';
    const textIds = nextUser();
    mockApis({ [textIds]: [{ id: 'abc' }] });
    await (
      await POST(post({ mode: 'discover', currentUserId: textIds }))
    ).text();

    const hardcoverCalls = fetchMock.mock.calls.filter(([url]) =>
      String(url).startsWith('https://hardcover.test')
    );
    expect(hardcoverCalls).toHaveLength(0);
  });

  it('asks Hardcover in chunks of 150 ids', async () => {
    const current = nextUser();
    mockApis({
      [current]: Array.from({ length: 151 }, (_, i) => ({ id: String(i + 1) })),
    });
    await (
      await POST(post({ mode: 'discover', currentUserId: current }))
    ).text();
    const hardcoverCalls = fetchMock.mock.calls.filter(([url]) =>
      String(url).startsWith('https://hardcover.test')
    );
    expect(hardcoverCalls).toHaveLength(2);
  });
});
