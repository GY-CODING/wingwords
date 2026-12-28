import { act, renderHook } from '@testing-library/react';
import { TextDecoder, TextEncoder } from 'util';
import { useBookRecommendations } from './useBookRecommendations';

Object.assign(global, { TextDecoder, TextEncoder });

const fetchMock = jest.fn();
const encoder = new TextEncoder();

/** A streamed answer: each part is one chunk of the body. */
function streamed(...parts: string[]) {
  const queue = parts.map((p) => encoder.encode(p));
  return {
    ok: true,
    body: {
      getReader: () => ({
        read: async () =>
          queue.length
            ? { done: false, value: queue.shift() }
            : { done: true, value: undefined },
        cancel: () => Promise.reject(new Error('already closed')),
      }),
    },
  };
}

let uid = 0;
const nextId = () => `user-${++uid}`;
const sentBody = (call = -1) =>
  JSON.parse(fetchMock.mock.calls.at(call)[1].body as string);

beforeEach(() => {
  jest.clearAllMocks();
  global.fetch = fetchMock;
});

describe('useBookRecommendations', () => {
  it('streams recommendations from a friend and caches them', async () => {
    const me = nextId();
    fetchMock.mockResolvedValue(streamed('Lee ', 'Dune'));
    const { result } = renderHook(() => useBookRecommendations());

    await act(() => result.current.getRecommendations('ana', me, 'Ana', 'es'));
    expect(result.current.messages).toEqual([
      { role: 'assistant', content: 'Lee Dune' },
    ]);
    expect(sentBody()).toEqual({
      targetUserId: 'ana',
      currentUserId: me,
      targetUserName: 'Ana',
      mode: 'recommend',
      language: 'es',
    });

    const again = renderHook(() => useBookRecommendations());
    await act(() =>
      again.result.current.getRecommendations('ana', me, 'Ana', 'es')
    );
    expect(again.result.current.messages).toHaveLength(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('asks again after the cache expires', async () => {
    const now = jest.spyOn(Date, 'now').mockReturnValue(0);
    const me = nextId();
    fetchMock.mockImplementation(async () => streamed('Hola'));
    const { result } = renderHook(() => useBookRecommendations());
    await act(() => result.current.getDiscoverRecommendations(me));
    now.mockReturnValue(6 * 60 * 1000);
    await act(() => result.current.getDiscoverRecommendations(me));
    expect(fetchMock).toHaveBeenCalledTimes(2);
    now.mockRestore();
  });

  it('caches discover recommendations per language', async () => {
    const me = nextId();
    fetchMock.mockImplementation(async () => streamed('Prueba Hyperion'));
    const { result } = renderHook(() => useBookRecommendations());
    await act(() => result.current.getDiscoverRecommendations(me, 'es'));
    await act(() => result.current.getDiscoverRecommendations(me, 'es'));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(sentBody()).toEqual({
      currentUserId: me,
      mode: 'discover',
      language: 'es',
    });
  });

  it('sends the conversation with each question', async () => {
    fetchMock.mockImplementation(async () => streamed('Respuesta'));
    const { result } = renderHook(() => useBookRecommendations());
    await act(() => result.current.getRecommendations('ana', nextId(), 'Ana'));
    await act(() =>
      result.current.askQuestion('¿Y fantasía?', 'ana', 'me', 'Ana', 'es')
    );
    expect(sentBody().history).toEqual([{ role: 'model', text: 'Respuesta' }]);
    expect(result.current.messages.map((m) => m.role)).toEqual([
      'assistant',
      'user',
      'assistant',
    ]);

    await act(() => result.current.askDiscoverQuestion('¿Más?', 'me'));
    expect(sentBody()).toMatchObject({ mode: 'discover', question: '¿Más?' });
    expect(sentBody().history.map((h: { role: string }) => h.role)).toEqual([
      'model',
      'user',
      'model',
    ]);
  });

  it.each([
    ['a failed request', { ok: false, status: 500 }, 'Request failed: 500'],
    ['no body', { ok: true, body: null }, 'No response body'],
    ['an empty answer', streamed('   '), 'Empty response — please try again'],
    [
      'an error marker',
      streamed('\n\n[ERROR]'),
      'AI service error — please try again',
    ],
  ])(
    'shows an error on %s and drops the empty bubble',
    async (_, response, message) => {
      fetchMock.mockResolvedValue(response);
      const { result } = renderHook(() => useBookRecommendations());
      await act(() =>
        result.current.getRecommendations('ana', nextId(), 'Ana')
      );
      expect(result.current.error).toBe(message);
      expect(result.current.messages).toEqual([]);
      expect(result.current.isLoading).toBe(false);
    }
  );

  it('keeps the text already received when the stream fails later', async () => {
    fetchMock.mockResolvedValue(streamed('Lee Dune', '[ERROR]'));
    const { result } = renderHook(() => useBookRecommendations());
    await act(() => result.current.getRecommendations('ana', nextId(), 'Ana'));
    expect(result.current.messages).toEqual([
      { role: 'assistant', content: 'Lee Dune' },
    ]);
  });

  it('reports something that is not an Error', async () => {
    fetchMock.mockRejectedValue('offline');
    const { result } = renderHook(() => useBookRecommendations());
    await act(() => result.current.getDiscoverRecommendations(nextId()));
    expect(result.current.error).toBe('Something went wrong');
  });

  it('stays quiet when a request is aborted', async () => {
    fetchMock.mockRejectedValue(
      Object.assign(new Error('x'), { name: 'AbortError' })
    );
    const { result } = renderHook(() => useBookRecommendations());
    await act(() => result.current.getDiscoverRecommendations(nextId()));
    expect(result.current.error).toBeNull();
  });

  it('retries the last request under the same cache key', async () => {
    const me = nextId();
    fetchMock.mockResolvedValueOnce({ ok: false, status: 503 });
    const { result } = renderHook(() => useBookRecommendations());
    await act(() => result.current.retry());
    expect(fetchMock).not.toHaveBeenCalled();

    await act(() => result.current.getRecommendations('ana', me, 'Ana', 'es'));
    expect(result.current.error).toBe('Request failed: 503');

    fetchMock.mockResolvedValueOnce(streamed('Ahora sí'));
    await act(() => result.current.retry());
    expect(result.current.messages).toEqual([
      { role: 'assistant', content: 'Ahora sí' },
    ]);

    const reopened = renderHook(() => useBookRecommendations());
    await act(() =>
      reopened.result.current.getRecommendations('ana', me, 'Ana', 'es')
    );
    expect(reopened.result.current.messages[0].content).toBe('Ahora sí');
    expect(fetchMock).toHaveBeenCalledTimes(2);

    fetchMock.mockResolvedValueOnce({ ok: false, status: 500 });
    await act(() => result.current.retry());
    expect(result.current.messages).toEqual([]);

    act(() => result.current.clearMessages());
    expect(result.current.error).toBeNull();
  });
});
