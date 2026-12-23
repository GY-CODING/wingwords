export const WINGWORDS_URL = 'https://wingwords.gycoding.com';

/**
 * Public link to a list. It names the owner, so whoever opens it lands on
 * that person's list and not on a list of their own with the same path.
 */
export function listShareUrl(ownerProfileId: string, listId: string): string {
  return `${WINGWORDS_URL}/users/${ownerProfileId}/lists/${listId}`;
}

/** The iOS app on the App Store. */
export const WINGWORDS_APP_STORE_URL: string | null =
  'https://apps.apple.com/es/app/wingwords/id6762354003';

/** The Android app on Google Play. `null` while there is none: the badge then says
 *  "Coming soon" and links nowhere. */
export const WINGWORDS_GOOGLE_PLAY_URL: string | null = null;
