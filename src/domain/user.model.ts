import type { UUID } from 'node:crypto';
import type HardcoverBook from './HardcoverBook';

/** Session user (built from the own GY Books profile). */
export interface User {
  id: UUID;
  username: string;
  picture: string;
  phoneNumber: string | null;
  biography?: string | null;
}

export interface UserUpdateData {
  username: string;
  picture: string;
  phoneNumber: string | null;
}

export interface EditData {
  username: string;
  picture: string;
  phoneNumber: string | null;
}

export type UserProfileBook = HardcoverBook;
