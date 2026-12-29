import { act, renderHook } from '@testing-library/react';
import { useBiography } from '@/hooks/useBiography';
import { useProfileBiography } from './useProfileBiography';

jest.mock('@/hooks/useBiography', () => ({ useBiography: jest.fn() }));

const handleUpdateBiography = jest.fn();
const setIsError = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  (useBiography as jest.Mock).mockReturnValue({
    handleUpdateBiography,
    setIsUpdated: jest.fn(),
    setIsError,
    isLoading: false,
    isUpdated: false,
    isError: false,
  });
});

describe('useProfileBiography', () => {
  it('shows the saved biography, or nothing', () => {
    expect(
      renderHook(() => useProfileBiography({ biography: 'Hola' } as never))
        .result.current.biography
    ).toBe('Hola');
    expect(
      renderHook(() => useProfileBiography(null)).result.current.biography
    ).toBe('');
  });

  it('edits a copy and closes the editor after saving', async () => {
    handleUpdateBiography.mockResolvedValue(true);
    const { result } = renderHook(() =>
      useProfileBiography({ biography: 'Hola' } as never)
    );

    act(() => result.current.handleEditBiography());
    act(() => result.current.handleBiographyChange('Hola, lectores'));
    expect(result.current).toMatchObject({
      isEditingBiography: true,
      biography: 'Hola, lectores',
    });

    await act(() => result.current.handleBiographySave());
    expect(handleUpdateBiography).toHaveBeenCalledWith('Hola, lectores');
    expect(result.current.isEditingBiography).toBe(false);
  });

  it('keeps editing when the save fails, and cancels cleanly', async () => {
    handleUpdateBiography.mockResolvedValue(false);
    const { result } = renderHook(() => useProfileBiography(null));

    act(() => result.current.handleEditBiography());
    expect(result.current.biography).toBe('');
    await act(() => result.current.handleBiographySave());
    expect(result.current.isEditingBiography).toBe(true);

    act(() => result.current.handleCancelBiography());
    expect(result.current.isEditingBiography).toBe(false);
    expect(setIsError).toHaveBeenCalledWith(false);
  });
});
