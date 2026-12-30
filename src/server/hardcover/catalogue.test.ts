/**
 * @jest-environment node
 */
import { catalogue } from './catalogue';
import { queryHardcover } from './hardcoverClient';

jest.mock('./hardcoverClient', () => ({ queryHardcover: jest.fn() }));
const query = queryHardcover as jest.Mock;

beforeEach(() => {
  catalogue.clear();
  query.mockReset();
  query.mockImplementation(async (gql: string, { ids }) =>
    gql.includes('GetEditionsByIds')
      ? { editions: ids.map((id: number) => ({ id })) }
      : { books: ids.map((id: number) => ({ id })) }
  );
});

describe('catalogue', () => {
  it('asks in batches of 100 and never twice for the same book', async () => {
    const ids = Array.from({ length: 101 }, (_, i) => i + 1);
    expect(await catalogue.getBooks(ids)).toHaveLength(101);
    expect(query).toHaveBeenCalledTimes(2);
    await catalogue.getCovers(ids);
    expect(query).toHaveBeenCalledTimes(2);
  });

  it('takes the pages of the one edition that comes with them', async () => {
    query.mockResolvedValue({
      books: [{ id: 1, pages: 5, paged_edition: [{ pages: 272 }] }],
    });
    expect((await catalogue.getBooks(['1']))[0].pageCount).toBe(272);
  });

  it('gives the books without their editions when those fail', async () => {
    query.mockImplementation(async (gql: string) => {
      if (gql.includes('GetEditionsByIds')) throw new Error('down');
      return { books: [{ id: 1 }] };
    });
    expect(await catalogue.getBooks(['1'], { '1': '10' })).toMatchObject([
      { id: '1', editions: [] },
    ]);
  });

  it('leaves out what Hardcover does not know', async () => {
    query.mockResolvedValue(undefined);
    expect(await catalogue.getBooks(['1'])).toEqual([]);
  });
});
