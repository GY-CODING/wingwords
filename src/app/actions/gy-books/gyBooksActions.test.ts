/**
 * @jest-environment node
 */
import { EBookStatus, EFriendRequestCommand } from '@gycoding/nebula';
import fetchBookById from '@/app/actions/book/fetchBookById';
import { activityRepository } from '@/server/gy-books/activity.repository';
import { bookRepository } from '@/server/gy-books/book.repository';
import { friendRepository } from '@/server/gy-books/friend.repository';
import { listRepository } from '@/server/gy-books/list.repository';
import {
  hallOfFameRepository,
  profileRepository,
} from '@/server/gy-books/profile.repository';
import { logger } from '@/utils/logger';
import { createActivity, toggleActivityLike } from './activity';
import { rateBook, removeBook } from './books';
import {
  answerFriendRequest,
  removeFriend,
  sendFriendRequest,
} from './friends';
import {
  addBookToList,
  createList,
  deleteList,
  moveList,
  removeBookFromList,
  updateList,
} from './lists';
import {
  addHallOfFameBook,
  removeHallOfFameBook,
  setHallOfFameQuote,
  updateBiography,
} from './profile';

jest.mock('@/utils/logger', () => ({
  logger: { info: jest.fn(), warn: jest.fn(), error: jest.fn() },
}));
jest.mock('@/app/actions/book/fetchBookById', () => jest.fn());
jest.mock('@/server/gy-books/activity.repository', () => ({
  activityRepository: { create: jest.fn(), react: jest.fn() },
}));
jest.mock('@/server/gy-books/book.repository', () => ({
  bookRepository: {
    get: jest.fn(),
    updateUserData: jest.fn(),
    remove: jest.fn(),
  },
}));
jest.mock('@/server/gy-books/friend.repository', () => ({
  friendRepository: {
    sendRequest: jest.fn(),
    manageRequest: jest.fn(),
    remove: jest.fn(),
  },
}));
jest.mock('@/server/gy-books/list.repository', () => ({
  listRepository: {
    create: jest.fn(),
    update: jest.fn(),
    move: jest.fn(),
    remove: jest.fn(),
    addBook: jest.fn(),
    removeBook: jest.fn(),
  },
}));
jest.mock('@/server/gy-books/profile.repository', () => ({
  profileRepository: { updateBiography: jest.fn() },
  hallOfFameRepository: {
    addBook: jest.fn(),
    removeBook: jest.fn(),
    setQuote: jest.fn(),
  },
}));

const book = { id: '1', title: 'Dune', author: { name: 'Herbert' } };
const apiList = (id: string, order = 0) => ({
  id,
  name: id,
  visibility: 'PRIVATE',
  order,
  books: [],
});

beforeEach(() => jest.resetAllMocks());

describe('activity, friends and profile actions', () => {
  it('forward to their repositories', async () => {
    await createActivity('hi');
    await toggleActivityLike({ id: 'a', profileId: 'p' });
    await sendFriendRequest('p1');
    await answerFriendRequest('r1', EFriendRequestCommand.DENY);
    await removeFriend('p2');
    await updateBiography('bio');
    await addHallOfFameBook('b1');
    await removeHallOfFameBook('b2');
    await setHallOfFameQuote('q');

    expect(activityRepository.create).toHaveBeenCalledWith('hi');
    expect(activityRepository.react).toHaveBeenCalledWith({
      id: 'a',
      profileId: 'p',
    });
    expect(friendRepository.sendRequest).toHaveBeenCalledWith('p1');
    expect(friendRepository.manageRequest).toHaveBeenCalledWith(
      'r1',
      EFriendRequestCommand.DENY
    );
    expect(friendRepository.remove).toHaveBeenCalledWith('p2');
    expect(profileRepository.updateBiography).toHaveBeenCalledWith('bio');
    expect(hallOfFameRepository.addBook).toHaveBeenCalledWith('b1');
    expect(hallOfFameRepository.removeBook).toHaveBeenCalledWith('b2');
    expect(hallOfFameRepository.setQuote).toHaveBeenCalledWith('q');
  });
});

describe('rateBook', () => {
  const input = { bookId: '1', rating: 4, status: EBookStatus.READ };

  it('saves over the stored data and publishes the new activities', async () => {
    (bookRepository.get as jest.Mock).mockResolvedValue({
      userData: { status: EBookStatus.READING, rating: 0, review: 'old' },
    });
    (bookRepository.updateUserData as jest.Mock).mockResolvedValue({
      id: '1',
      userData: { status: EBookStatus.READ, rating: 4, progress: 1 },
    });
    (fetchBookById as jest.Mock).mockResolvedValue(book);

    await rateBook(input, { username: 'ana' });

    expect(
      (bookRepository.updateUserData as jest.Mock).mock.calls[0][1]
    ).toMatchObject({ status: EBookStatus.READ, rating: 4, review: 'old' });
    const messages = (activityRepository.create as jest.Mock).mock.calls.map(
      ([m]) => m
    );
    expect(messages).toHaveLength(2);
    expect(messages[0]).toContain('has finished reading "Dune"');
    expect(logger.info).toHaveBeenCalled();
  });

  it('names the edition they read in the activity', async () => {
    (bookRepository.get as jest.Mock).mockResolvedValue(null);
    (bookRepository.updateUserData as jest.Mock).mockResolvedValue({
      id: '1',
      userData: { status: EBookStatus.READ, rating: 0, editionId: '7' },
    });
    (fetchBookById as jest.Mock).mockResolvedValue({
      ...book,
      editions: [{ id: 7, title: 'Duna' }],
    });
    await rateBook(input, { username: 'ana' });
    expect(activityRepository.create).toHaveBeenCalledWith(
      expect.stringContaining('has finished reading "Duna"')
    );
  });

  it('uses the client data when the stored book cannot be read', async () => {
    (bookRepository.get as jest.Mock).mockRejectedValue(new Error('down'));
    (bookRepository.updateUserData as jest.Mock).mockResolvedValue({
      id: '1',
      userData: { status: EBookStatus.READ, rating: 4 },
    });

    await rateBook(input, {
      username: 'ana',
      previous: { status: EBookStatus.READ, rating: 4 },
    });

    expect(logger.warn).toHaveBeenCalledWith(
      'Stored reading data could not be read before saving',
      expect.anything()
    );
    expect(activityRepository.create).not.toHaveBeenCalled();
  });

  it('falls back to the client data for an unknown or empty book', async () => {
    (bookRepository.get as jest.Mock).mockResolvedValueOnce(null);
    (bookRepository.updateUserData as jest.Mock).mockResolvedValue({ id: '1' });
    await rateBook(input, { username: 'ana' });
    (bookRepository.get as jest.Mock).mockResolvedValueOnce({ id: '1' });
    await rateBook(input, { username: 'ana' });
    expect(fetchBookById).not.toHaveBeenCalled();
  });

  it('publishes nothing without a username', async () => {
    (bookRepository.get as jest.Mock).mockResolvedValue(null);
    (bookRepository.updateUserData as jest.Mock).mockResolvedValue({
      id: '1',
      userData: { status: EBookStatus.READ, rating: 4 },
    });
    await rateBook(input, { username: '' });
    expect(fetchBookById).not.toHaveBeenCalled();
  });

  it('keeps the rating when the activities fail', async () => {
    (bookRepository.get as jest.Mock).mockResolvedValue(null);
    (bookRepository.updateUserData as jest.Mock).mockResolvedValue({
      id: '1',
      userData: { status: EBookStatus.READ, rating: 4 },
    });
    (fetchBookById as jest.Mock).mockRejectedValue(new Error('hardcover'));
    await expect(rateBook(input, { username: 'ana' })).resolves.toMatchObject({
      id: '1',
    });
    expect(logger.warn).toHaveBeenCalledWith(
      'Rating activities could not be published',
      expect.anything()
    );
  });

  it('removes a book', async () => {
    await removeBook('1');
    expect(bookRepository.remove).toHaveBeenCalledWith('1');
  });
});

describe('list actions', () => {
  it('creates a private list by default and logs it', async () => {
    (listRepository.create as jest.Mock).mockResolvedValue(apiList('l1', 3));
    const list = await createList({ name: 'Fav' } as never);
    expect(list.id).toBe('l1');
    expect(listRepository.create).toHaveBeenCalledWith({
      visibility: 'PRIVATE',
      name: 'Fav',
      books: [],
    });
    expect(logger.info).toHaveBeenCalledWith('List created', {
      additionalData: expect.objectContaining({ listId: 'l1', order: 3 }),
    });
  });

  it('updates, moves and edits the books of a list', async () => {
    (listRepository.update as jest.Mock).mockResolvedValue(apiList('l1'));
    (listRepository.move as jest.Mock).mockResolvedValue([
      apiList('l2', 0),
      apiList('l1', 1),
    ]);
    (listRepository.addBook as jest.Mock).mockResolvedValue(apiList('l1'));

    await updateList({ id: 'l1', books: [{ bookId: 'b', order: 0 }] } as never);
    await updateList({ id: 'l1' } as never);
    const moved = await moveList('l1', 1);
    await addBookToList('l1', 'b1');
    await removeBookFromList('l1', 'b1');
    await deleteList('l1');

    expect(moved.map((l) => l.id)).toEqual(['l2', 'l1']);
    expect(logger.info).toHaveBeenCalledWith('List moved', {
      additionalData: { listId: 'l1', order: 1, total: 2, savedOrder: 1 },
    });
    expect(listRepository.removeBook).toHaveBeenCalledWith('l1', 'b1');
    expect(listRepository.remove).toHaveBeenCalledWith('l1');
  });

  it('logs the move of a list missing from the answer', async () => {
    (listRepository.move as jest.Mock).mockResolvedValue([]);
    await moveList('lx', 0);
    expect(logger.info).toHaveBeenCalledWith('List moved', {
      additionalData: {
        listId: 'lx',
        order: 0,
        total: 0,
        savedOrder: undefined,
      },
    });
  });

  it('logs and rethrows a failure', async () => {
    (listRepository.remove as jest.Mock).mockRejectedValue(new Error('no'));
    await expect(deleteList('l1')).rejects.toThrow('no');
    expect(logger.error).toHaveBeenCalledWith(
      'List could not be deleted',
      { additionalData: { listId: 'l1' } },
      expect.any(Error)
    );
  });
});
