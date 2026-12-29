import { act, renderHook, waitFor } from '@testing-library/react';
import { parseHardcoverCSV } from '@/utils/hardcoverParser';
import { useHardcoverCsvImport } from './useHardcoverCsvImport';

jest.mock('@/utils/hardcoverParser', () => ({ parseHardcoverCSV: jest.fn() }));

const mockParse = parseHardcoverCSV as jest.Mock;
const mockFetch = jest.fn();
global.fetch = mockFetch;

const row = (id: string) => ({
  goodreadsId: id,
  hardcoverEditionId: `e${id}`,
  title: `Libro ${id}`,
});
const fileWith = (read: () => Promise<string>) => {
  const file = new File([''], 'hardcover.csv');
  Object.defineProperty(file, 'text', { value: read });
  return file;
};
const csvFile = () => fileWith(() => Promise.resolve('csv'));
const bodyIds = (call: number) =>
  JSON.parse(mockFetch.mock.calls[call][1].body).ids as string[];

describe('useHardcoverCsvImport', () => {
  beforeEach(() => jest.clearAllMocks());

  it('fetches the books by id in batches of 20 and preselects them', async () => {
    const rows = Array.from({ length: 22 }, (_, i) => row(String(i + 1)));
    mockParse.mockReturnValue(rows);
    mockFetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [{ id: '1', title: 'Uno' }],
      })
      .mockResolvedValueOnce({ ok: false })
      .mockRejectedValueOnce(new Error('offline'));
    const { result } = renderHook(() => useHardcoverCsvImport());

    await act(() => result.current.handleFileUpload(csvFile()));

    expect(bodyIds(0)).toHaveLength(20);
    expect(bodyIds(1)).toEqual(['21', '22']);
    expect(result.current.status).toBe('done');
    expect(result.current.progress).toEqual({ current: 22, total: 22 });
    expect(result.current.results[0]).toMatchObject({
      importSource: 'hardcover',
      candidates: [{ id: '1' }],
      selectedCandidate: { id: '1' },
      preferredEditionId: 'e1',
    });
    expect(result.current.results[21]).toMatchObject({
      candidates: [],
      selectedCandidate: null,
    });
    expect(result.current.parsedBooks).toHaveLength(22);

    await act(() => result.current.handleFileUpload(csvFile()));
    expect(result.current.results[0].candidates).toEqual([]);
  });

  it('reports an empty file and a file that cannot be read', async () => {
    mockParse.mockReturnValue([]);
    const { result } = renderHook(() => useHardcoverCsvImport());
    await act(() => result.current.handleFileUpload(csvFile()));
    expect(result.current).toMatchObject({
      status: 'error',
      errorMessage: 'No valid books found in the Hardcover CSV file.',
    });

    await act(() =>
      result.current.handleFileUpload(
        fileWith(() => Promise.reject(new Error('unreadable')))
      )
    );
    expect(result.current.errorMessage).toBe('unreadable');

    await act(() =>
      result.current.handleFileUpload(fileWith(() => Promise.reject('bad')))
    );
    expect(result.current.errorMessage).toBe('Unknown error parsing CSV');
  });

  it('drops the results when reset while fetching', async () => {
    mockParse.mockReturnValue(
      Array.from({ length: 21 }, (_, i) => row(String(i)))
    );
    let release!: () => void;
    mockFetch.mockReturnValueOnce(
      new Promise((resolve) => {
        release = () => resolve({ ok: true, json: async () => [] });
      })
    );
    const { result } = renderHook(() => useHardcoverCsvImport());

    let upload!: Promise<void>;
    act(() => {
      upload = result.current.handleFileUpload(csvFile()) as never;
    });
    await waitFor(() => expect(mockFetch).toHaveBeenCalledTimes(1));
    act(() => result.current.reset());
    await act(async () => {
      release();
      await upload;
    });

    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(result.current).toMatchObject({ status: 'idle', results: [] });
  });

  it('picks, skips and filters by shelf', async () => {
    mockParse.mockReturnValue([row('1'), row('2')]);
    mockFetch.mockResolvedValue({ ok: true, json: async () => [] });
    const { result } = renderHook(() => useHardcoverCsvImport());
    await act(() => result.current.handleFileUpload(csvFile()));

    act(() => result.current.setSelectedCandidate('1', { id: '1' } as never));
    act(() => result.current.toggleSkipped('2'));
    act(() => result.current.setShelfFilter('all'));

    expect(result.current.results.map((r) => r.skipped)).toEqual([false, true]);
    expect(result.current.results[0].selectedCandidate).toEqual({ id: '1' });
    expect(result.current.results[1].selectedCandidate).toBeNull();
    expect(result.current.shelfFilter).toBe('all');
  });
});
