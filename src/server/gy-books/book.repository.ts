import 'server-only';
import { Book, PageRequest, UserData } from '@gycoding/nebula';
import { EAuthMode, gyBooksClient } from '../http/gyBooksClient';
import { getSessionIdentity } from '../auth/session';
import { isApiError } from '../http/ApiError';
import { BOOKS_ENDPOINTS } from './endpoints';

const isNotFound = (error: unknown) =>
  isApiError(error) && error.status === 404;

const getPublicBook = (bookId: string) =>
  gyBooksClient.get<Book>(BOOKS_ENDPOINTS.publicBook(bookId), {
    auth: EAuthMode.NONE,
  });

/** The iOS app reads the libraries with this same size. */
const EDITIONS_PAGE_SIZE = 200;
const EDITIONS_MAX_PAGES = 25;

export const bookRepository = {
  /**
   * Book with the viewer's reading data when there is a session.
   * Falls back to the public book if the private endpoint is down,
   * so the page still renders. Unknown books resolve to `null`.
   */
  async get(bookId: string): Promise<Book | null> {
    try {
      if (!(await getSessionIdentity())) return await getPublicBook(bookId);
      try {
        return await gyBooksClient.get<Book>(BOOKS_ENDPOINTS.book(bookId));
      } catch (error) {
        if (isApiError(error) && error.status >= 500) {
          return await getPublicBook(bookId);
        }
        throw error;
      }
    } catch (error) {
      if (isNotFound(error)) return null;
      throw error;
    }
  },

  /** Library of any profile; books are public. */
  listByProfile(
    profileId: string,
    { page, size }: PageRequest
  ): Promise<Book[]> {
    return gyBooksClient.get<Book[]>(BOOKS_ENDPOINTS.library(profileId), {
      auth: EAuthMode.OPTIONAL,
      query: { page, size },
    });
  },

  /** `{ [bookId]: editionId }` of the books whose edition the reader chose. */
  async editionsByProfile(profileId: string): Promise<Record<string, string>> {
    const editions: Record<string, string> = {};
    for (let page = 0; page < EDITIONS_MAX_PAGES; page++) {
      const books = await this.listByProfile(profileId, {
        page,
        size: EDITIONS_PAGE_SIZE,
      });
      for (const { id, userData } of books) {
        if (userData?.editionId) editions[id] = userData.editionId;
      }
      if (books.length < EDITIONS_PAGE_SIZE) break;
    }
    return editions;
  },

  updateUserData(bookId: string, userData: Partial<UserData>): Promise<Book> {
    return gyBooksClient.patch<Book>(BOOKS_ENDPOINTS.book(bookId), {
      body: { userData },
    });
  },

  remove(bookId: string): Promise<void> {
    return gyBooksClient.delete(BOOKS_ENDPOINTS.book(bookId));
  },
};
