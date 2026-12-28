/**
 * @jest-environment node
 */
import { GoogleGenAI } from '@google/genai';

jest.mock('@google/genai', () => ({ GoogleGenAI: jest.fn() }));

const generateContentStream = jest.fn();

async function* stream(...texts: (string | undefined)[]) {
  for (const text of texts) yield { text };
}

/** Fresh module per test: the client is a module-level singleton. */
function loadService() {
  let service!: typeof import('./geminiService');
  jest.isolateModules(() => {
    service = jest.requireActual('./geminiService');
  });
  return service;
}

const collect = async (generator: AsyncGenerator<string>) => {
  const out: string[] = [];
  for await (const part of generator) out.push(part);
  return out;
};

const books = [
  { id: '1', title: 'Dune', author: 'Herbert', rating: 5, status: 'READ' },
  { id: '2', title: 'Emma', author: 'Austen' },
];

beforeEach(() => {
  jest.clearAllMocks();
  process.env.GEMINI_API_KEY = 'key';
  (GoogleGenAI as unknown as jest.Mock).mockImplementation(() => ({
    models: { generateContentStream },
  }));
  generateContentStream.mockImplementation(async () =>
    stream('Hola', undefined, ' mundo')
  );
});

const lastRequest = () => generateContentStream.mock.calls.at(-1)[0];
const prompt = () => lastRequest().contents[0].parts[0].text as string;

describe('streamBookRecommendations', () => {
  it('streams the text chunks and builds the prompt from both libraries', async () => {
    const { streamBookRecommendations } = loadService();
    const out = await collect(
      streamBookRecommendations({
        targetUserName: 'Ana',
        targetUserBooks: books,
        currentUserBooks: [],
        language: 'es',
      })
    );
    expect(out).toEqual(['Hola', ' mundo']);
    expect(prompt()).toContain("Ana's library");
    expect(prompt()).toContain(
      '**"Dune"** by Herbert — rated 5/5 by this user [READ]'
    );
    expect(prompt()).toContain('- **"Emma"** by Austen\n');
    expect(prompt()).toContain('(no books recorded)');
    expect(lastRequest().config.systemInstruction).toContain('Spanish');
  });

  it('puts the question first when there is no history', async () => {
    const { streamBookRecommendations } = loadService();
    await collect(
      streamBookRecommendations({
        targetUserName: 'Ana',
        targetUserBooks: [],
        currentUserBooks: [],
        userQuestion: '¿Fantasía?',
      })
    );
    expect(prompt().startsWith('¿Fantasía?')).toBe(true);
    expect(lastRequest().config.systemInstruction).toContain('English');
  });

  it('replays the history and adds the question as the last turn', async () => {
    const { streamBookRecommendations } = loadService();
    await collect(
      streamBookRecommendations({
        targetUserName: 'Ana',
        targetUserBooks: [],
        currentUserBooks: [],
        userQuestion: 'Otra',
        history: [
          { role: 'user', text: 'Hola' },
          { role: 'model', text: 'Lee Dune' },
        ],
      })
    );
    const { contents } = lastRequest();
    expect(contents.map((c: { role: string }) => c.role)).toEqual([
      'user',
      'user',
      'model',
      'user',
    ]);
    expect(contents[0].parts[0].text).toContain('I am visiting');
    expect(contents[3].parts[0].text).toBe('Otra');
  });

  it('fails without an API key', async () => {
    delete process.env.GEMINI_API_KEY;
    const { streamBookRecommendations } = loadService();
    await expect(
      collect(
        streamBookRecommendations({
          targetUserName: 'Ana',
          targetUserBooks: [],
          currentUserBooks: [],
        })
      )
    ).rejects.toThrow('GEMINI_API_KEY is not configured');
  });
});

describe('streamDiscoverRecommendations', () => {
  it('reuses one client and builds the discover prompt', async () => {
    const { streamDiscoverRecommendations } = loadService();
    await collect(streamDiscoverRecommendations({ currentUserBooks: books }));
    expect(prompt()).toContain('Based on my reading history');
    await collect(
      streamDiscoverRecommendations({
        currentUserBooks: [],
        userQuestion: 'Ciencia ficción',
      })
    );
    expect(prompt().startsWith('Ciencia ficción')).toBe(true);
    expect(GoogleGenAI).toHaveBeenCalledTimes(1);
  });

  it('replays the history without a new question', async () => {
    const { streamDiscoverRecommendations } = loadService();
    await collect(
      streamDiscoverRecommendations({
        currentUserBooks: [],
        history: [{ role: 'user', text: 'Hola' }],
        language: 'es',
      })
    );
    expect(lastRequest().contents).toHaveLength(2);
    expect(lastRequest().config.systemInstruction).toContain('Spanish');
  });
});
