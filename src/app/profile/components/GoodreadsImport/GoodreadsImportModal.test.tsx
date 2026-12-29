import { fireEvent, render, screen, within } from '@testing-library/react';
import { useMediaQuery } from '@mui/material';
import { DEFAULT_COVER_IMAGE } from '@/utils/constants/constants';
import type { ImportBookResult } from '../../hooks/useGoodreadsImport';
import { GoodreadsImportModal } from './GoodreadsImportModal';

jest.mock('@mui/material', () => ({
  ...jest.requireActual('@mui/material'),
  useMediaQuery: jest.fn(),
}));
jest.mock('@/hooks/useTranslation', () => ({
  useTranslation: () => ({
    t: (key: string, params?: Record<string, unknown>) =>
      params ? `${key} ${JSON.stringify(params)}` : key,
  }),
}));

const source = (id: string, extra: object = {}) => ({
  goodreadsId: id,
  title: `Libro ${id}`,
  author: 'Autora',
  isbn: '',
  myRating: 0,
  averageRating: 0,
  shelf: 'read',
  dateRead: '',
  dateAdded: '',
  publisher: '',
  yearPublished: '',
  review: null,
  ...extra,
});
const candidate = (id: string, url = `${id}.jpg`) =>
  ({ id, title: `Edición ${id}`, cover: { url } }) as never;
const result = (
  id: string,
  extra: Partial<ImportBookResult> = {},
  sourceExtra: object = {}
): ImportBookResult =>
  ({
    source: source(id, sourceExtra),
    importSource: 'goodreads',
    candidates: [candidate(`h${id}`)],
    selectedCandidate: candidate(`h${id}`),
    skipped: false,
    ...extra,
  }) as never;

function renderModal(props: Record<string, unknown> = {}) {
  const handlers = {
    onClose: jest.fn(),
    onShelfFilterChange: jest.fn(),
    onFileUpload: jest.fn(),
    onSelectCandidate: jest.fn(),
    onToggleSkipped: jest.fn(),
    onReset: jest.fn(),
    onImport: jest.fn(),
  };
  const view = render(
    <GoodreadsImportModal
      open
      status="idle"
      results={[]}
      progress={{ current: 0, total: 0 }}
      errorMessage={null}
      shelfFilter="all"
      {...handlers}
      {...props}
    />
  );
  return { ...handlers, ...view };
}

beforeEach(() => (useMediaQuery as jest.Mock).mockReturnValue(false));

describe('GoodreadsImportModal: upload', () => {
  it('sends the chosen file and lets the same file be chosen again', () => {
    const { onFileUpload, container } = renderModal();
    expect(screen.getAllByText('Goodreads').length).toBeGreaterThan(0);
    const input = container.ownerDocument.querySelector(
      'input[type=file]'
    ) as HTMLInputElement;
    expect(input.closest('label')).toHaveTextContent(
      'profile.import.upload.button'
    );

    const file = new File(['csv'], 'goodreads.csv');
    fireEvent.change(input, { target: { files: [file] } });
    expect(onFileUpload).toHaveBeenCalledWith(file);
    expect(input.value).toBe('');

    fireEvent.change(input, { target: { files: [] } });
    fireEvent.change(input, { target: { files: null } });
    expect(onFileUpload).toHaveBeenCalledTimes(1);
  });

  it('closes from the title bar', () => {
    const { onClose } = renderModal();
    fireEvent.click(screen.getAllByRole('button')[0]);
    expect(onClose).toHaveBeenCalled();
  });

  it('slides up as a sheet on phones', () => {
    (useMediaQuery as jest.Mock).mockReturnValue(true);
    renderModal({ status: 'parsing', importSource: 'hardcover' });
    expect(
      screen.getByText('profile.import.status.parsing')
    ).toBeInTheDocument();
    expect(
      screen.getByText('profile.import.chip.hardcoverDetected')
    ).toBeInTheDocument();
  });

  it('shows the parsing error, or a generic one, and retries', () => {
    const { onReset, rerender } = renderModal({
      status: 'error',
      errorMessage: 'CSV roto',
    });
    expect(screen.getByText('CSV roto')).toBeInTheDocument();
    expect(
      screen.getByText('profile.import.chip.goodreadsDetected')
    ).toBeInTheDocument();
    fireEvent.click(screen.getByText('profile.import.action.tryAgain'));
    expect(onReset).toHaveBeenCalled();

    rerender(
      <GoodreadsImportModal
        open
        status="error"
        results={[]}
        progress={{ current: 0, total: 0 }}
        errorMessage={null}
        shelfFilter="all"
        onClose={jest.fn()}
        onShelfFilterChange={jest.fn()}
        onFileUpload={jest.fn()}
        onSelectCandidate={jest.fn()}
        onToggleSkipped={jest.fn()}
        onReset={jest.fn()}
      />
    );
    expect(
      screen.getByText('profile.import.error.generic')
    ).toBeInTheDocument();
  });
});

describe('GoodreadsImportModal: matching', () => {
  it('shows the search progress for each source', () => {
    const { rerender } = renderModal({
      status: 'searching',
      results: [result('1', { candidates: [], selectedCandidate: null })],
      progress: { current: 1, total: 4 },
    });
    expect(
      screen.getByText('profile.import.status.searching')
    ).toBeInTheDocument();
    expect(screen.getByText('1 / 4')).toBeInTheDocument();
    expect(screen.queryByText(/profile.import.notFound/)).toBeNull();

    rerender(
      <GoodreadsImportModal
        open
        status="searching"
        importSource="hardcover"
        results={[]}
        progress={{ current: 0, total: 0 }}
        errorMessage={null}
        shelfFilter="read"
        onClose={jest.fn()}
        onShelfFilterChange={jest.fn()}
        onFileUpload={jest.fn()}
        onSelectCandidate={jest.fn()}
        onToggleSkipped={jest.fn()}
        onReset={jest.fn()}
      />
    );
    expect(
      screen.getByText('profile.import.status.fetchingHardcover')
    ).toBeInTheDocument();
    expect(screen.getByText('profile.import.empty.shelf')).toBeInTheDocument();
  });

  it('lists matches, books not found and what is already in the library', () => {
    renderModal({
      status: 'done',
      libraryBookIds: new Set(['h1']),
      results: [
        result(
          '1',
          {},
          {
            myRating: 4,
            dateAdded: '2024/01/01',
            dateRead: '2024/02/01',
            review: 'Genial',
          }
        ),
        result('2', { skipped: true }),
        result('3', {
          candidates: [candidate('h3', '')],
          selectedCandidate: null,
        }),
        result('4', { candidates: [], selectedCandidate: null }),
      ],
    });
    expect(screen.getByText('★ 4/5')).toBeInTheDocument();
    expect(screen.getByText('Added 2024/01/01')).toBeInTheDocument();
    expect(screen.getByText('Finished 2024/02/01')).toBeInTheDocument();
    expect(screen.getByText(/Genial/)).toBeInTheDocument();
    expect(screen.getByText('In library')).toBeInTheDocument();
    expect(
      screen.getByText('profile.import.notFound {"count":1}')
    ).toBeInTheDocument();
    expect(screen.getByText('Libro 4')).toBeInTheDocument();
    expect(
      screen.getByText('profile.import.alreadyInLibrary {"count":1}')
    ).toBeInTheDocument();
    expect(screen.getByAltText('Edición h3')).toHaveAttribute(
      'src',
      DEFAULT_COVER_IMAGE
    );
  });

  it('picks or clears a candidate and skips a book', () => {
    const { onSelectCandidate, onToggleSkipped } = renderModal({
      status: 'done',
      results: [
        result('1', {
          candidates: [candidate('h1'), candidate('h9')],
        }),
      ],
    });
    fireEvent.click(screen.getByAltText('Edición h9'));
    expect(onSelectCandidate).toHaveBeenLastCalledWith(
      '1',
      expect.objectContaining({ id: 'h9' })
    );
    fireEvent.click(screen.getByAltText('Edición h1'));
    expect(onSelectCandidate).toHaveBeenLastCalledWith('1', null);
    fireEvent.click(screen.getByRole('checkbox'));
    expect(onToggleSkipped).toHaveBeenCalledWith('1');
  });

  it('changes the shelf but never to none', () => {
    const { onShelfFilterChange } = renderModal({
      status: 'done',
      shelfFilter: 'read',
      results: [result('1'), result('2', {}, { shelf: 'to-read' })],
    });
    expect(screen.queryByText('Libro 2')).toBeNull();
    fireEvent.click(screen.getByText('profile.import.shelf.toRead'));
    expect(onShelfFilterChange).toHaveBeenCalledWith('to-read');
    fireEvent.click(screen.getByText('profile.import.shelf.read'));
    expect(onShelfFilterChange).toHaveBeenCalledTimes(1);
  });

  it('selects every match, or clears them all', () => {
    const results = [
      result('1'),
      result('2', { skipped: true }),
      result('3', { selectedCandidate: null }),
    ];
    const { onToggleSkipped, onImport, unmount } = renderModal({
      status: 'done',
      results,
    });
    fireEvent.click(screen.getByText('profile.import.action.selectAll'));
    expect(onToggleSkipped.mock.calls).toEqual([['2']]);
    fireEvent.click(
      screen.getByText('profile.import.action.importSingular {"count":1}')
    );
    expect(onImport).toHaveBeenCalledWith([results[0]]);
    unmount();

    const all = renderModal({
      status: 'done',
      results: [result('1'), result('2')],
    });
    fireEvent.click(screen.getByText('profile.import.action.deselectAll'));
    expect(all.onToggleSkipped.mock.calls).toEqual([['1'], ['2']]);
    expect(
      screen.getByText('profile.import.action.importPlural {"count":2}')
    ).toBeInTheDocument();
    fireEvent.click(screen.getByText('profile.import.action.uploadAnother'));
    expect(all.onReset).toHaveBeenCalled();
  });

  it('imports without a handler', () => {
    renderModal({
      status: 'done',
      results: [result('1')],
      onImport: undefined,
    });
    fireEvent.click(
      screen.getByText('profile.import.action.importSingular {"count":1}')
    );
  });
});

describe('GoodreadsImportModal: saving', () => {
  const progress = (extra: object = {}) => ({
    current: 2,
    total: 4,
    successCount: 0,
    errorCount: 0,
    failedTitles: [],
    ...extra,
  });

  it('shows the save progress', () => {
    const { rerender } = renderModal({
      status: 'done',
      saveStatus: 'saving',
      saveProgress: progress(),
    });
    expect(
      screen.getByText('profile.import.status.saving')
    ).toBeInTheDocument();
    expect(screen.getByText('2 / 4')).toBeInTheDocument();
    expect(screen.queryByText('profile.import.action.selectAll')).toBeNull();

    rerender(
      <GoodreadsImportModal
        open
        status="done"
        results={[]}
        progress={{ current: 0, total: 0 }}
        errorMessage={null}
        shelfFilter="all"
        saveStatus="saving"
        saveProgress={progress({ current: 0, total: 0 })}
        onClose={jest.fn()}
        onShelfFilterChange={jest.fn()}
        onFileUpload={jest.fn()}
        onSelectCandidate={jest.fn()}
        onToggleSkipped={jest.fn()}
        onReset={jest.fn()}
      />
    );
    expect(screen.getByText('0 / 0')).toBeInTheDocument();
  });

  it('sums up what was saved and what failed', () => {
    const { onClose } = renderModal({
      status: 'done',
      saveStatus: 'done',
      saveProgress: progress({
        successCount: 3,
        errorCount: 1,
        failedTitles: ['Libro roto'],
      }),
    });
    expect(
      screen.getByText('profile.import.chip.saved {"count":3}')
    ).toBeInTheDocument();
    expect(
      screen.getByText('profile.import.chip.failed {"count":1}')
    ).toBeInTheDocument();
    expect(screen.getByText('Libro roto')).toBeInTheDocument();
    fireEvent.click(screen.getByText('profile.import.action.close'));
    expect(onClose).toHaveBeenCalled();
  });

  it('shows nothing extra when every book was skipped', () => {
    renderModal({
      status: 'done',
      saveStatus: 'done',
      saveProgress: progress(),
    });
    expect(screen.queryByText(/profile.import.chip.saved/)).toBeNull();
    expect(screen.queryByText('profile.import.error.couldNotSave')).toBeNull();
  });

  it('explains a failed import and lets it start again', () => {
    const { onReset, unmount } = renderModal({
      status: 'done',
      saveStatus: 'error',
      saveError: 'API caída',
    });
    expect(screen.getByText('API caída')).toBeInTheDocument();
    fireEvent.click(
      within(screen.getByRole('dialog')).getByText(
        'profile.import.action.tryAgain'
      )
    );
    expect(onReset).toHaveBeenCalled();
    unmount();

    renderModal({ status: 'done', saveStatus: 'error' });
    expect(
      screen.getByText('profile.import.error.importFailed')
    ).toBeInTheDocument();
  });
});
