/**
 * @jest-environment node
 */
import { catalogue } from '../hardcover/catalogue';
import { clearActivityLooks, getActivityLooks } from './activityLooks';
import { bookRepository } from './book.repository';

jest.mock('../hardcover/catalogue', () => ({
  catalogue: { getCovers: jest.fn(), getEditions: jest.fn() },
}));
jest.mock('./book.repository', () => ({
  bookRepository: { editionsByProfile: jest.fn() },
}));

const editionsByProfile = bookRepository.editionsByProfile as jest.Mock;
const getEditions = catalogue.getEditions as jest.Mock;
const reads = [
  { profileId: 'ana', bookId: '1' },
  { profileId: 'leo', bookId: '1' },
  { profileId: 'eva', bookId: '2' },
];

beforeEach(() => {
  jest.clearAllMocks();
  clearActivityLooks();
  (catalogue.getCovers as jest.Mock).mockResolvedValue({ '1': 'en.jpg' });
  getEditions.mockResolvedValue(
    new Map([['10', { title: 'Circe', cached_image: { url: 'es.jpg' } }]])
  );
  editionsByProfile.mockImplementation(async (id: string) => {
    if (id === 'eva') throw new Error('down');
    return id === 'ana' ? { '1': '10' } : {};
  });
});

describe('getActivityLooks', () => {
  it('gives each reader their edition and the default one to the rest', async () => {
    expect(await getActivityLooks(reads)).toEqual({
      'ana:1': { title: 'Circe', coverUrl: 'es.jpg' },
      'leo:1': { title: null, coverUrl: 'en.jpg' },
      'eva:2': { title: null, coverUrl: null },
    });
  });

  it('does not read the libraries again, except the one that failed', async () => {
    await getActivityLooks(reads);
    editionsByProfile.mockClear();
    await getActivityLooks(reads);
    expect(editionsByProfile.mock.calls).toEqual([['eva']]);
  });

  it('shows the default covers when the editions fail', async () => {
    getEditions.mockRejectedValue(new Error('down'));
    expect((await getActivityLooks(reads))['ana:1']).toEqual({
      title: null,
      coverUrl: 'en.jpg',
    });
  });
});
