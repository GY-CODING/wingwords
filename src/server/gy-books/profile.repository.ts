import 'server-only';
import {
  AddHallOfFameBookRequest,
  Profile,
  UpdateBiographyRequest,
  UpdateHallOfFameQuoteRequest,
} from '@gycoding/nebula';
import { EDataSource, serverEnv } from '../config/serverEnv';
import { gyBooksClient } from '../http/gyBooksClient';
import { BOOKS_ENDPOINTS } from './endpoints';
import { getOwnProfileFromMongo } from './mongo/profile.mongo';

const getOwnProfileFromApi = () =>
  gyBooksClient.get<Profile>(BOOKS_ENDPOINTS.ownProfile);

export const profileRepository = {
  /** Profile of the session user (resolved by the back from the token). */
  getOwn(): Promise<Profile> {
    return serverEnv.dataSource === EDataSource.MONGO
      ? getOwnProfileFromMongo()
      : getOwnProfileFromApi();
  },

  /** Any profile, with `isFriend`, Hall of Fame, activity and public lists. */
  get(profileId: string): Promise<Profile> {
    return gyBooksClient.get<Profile>(BOOKS_ENDPOINTS.profile(profileId));
  },

  search(query: string): Promise<Profile[]> {
    return gyBooksClient.get<Profile[]>(BOOKS_ENDPOINTS.profiles, {
      query: { query },
    });
  },

  updateBiography(biography: string): Promise<void> {
    const body: UpdateBiographyRequest = { biography };
    return gyBooksClient.patch(BOOKS_ENDPOINTS.biography, { body });
  },
};

export const hallOfFameRepository = {
  addBook(bookId: string): Promise<void> {
    const body: AddHallOfFameBookRequest = { bookId };
    return gyBooksClient.patch(BOOKS_ENDPOINTS.hallOfFameBook, { body });
  },

  removeBook(bookId: string): Promise<void> {
    return gyBooksClient.delete(BOOKS_ENDPOINTS.hallOfFameBookById(bookId));
  },

  setQuote(quote: string): Promise<void> {
    const body: UpdateHallOfFameQuoteRequest = { quote };
    return gyBooksClient.patch(BOOKS_ENDPOINTS.hallOfFameQuote, { body });
  },
};
