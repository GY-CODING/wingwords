'use server';

import {
  hallOfFameRepository,
  profileRepository,
} from '@/server/gy-books/profile.repository';

export async function updateBiography(biography: string): Promise<void> {
  await profileRepository.updateBiography(biography);
}

export async function addHallOfFameBook(bookId: string): Promise<void> {
  await hallOfFameRepository.addBook(bookId);
}

export async function removeHallOfFameBook(bookId: string): Promise<void> {
  await hallOfFameRepository.removeBook(bookId);
}

export async function setHallOfFameQuote(quote: string): Promise<void> {
  await hallOfFameRepository.setQuote(quote);
}
