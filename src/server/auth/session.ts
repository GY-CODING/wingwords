import 'server-only';
import { auth0 } from '@/lib/auth0';
import { ApiError } from '../http/ApiError';

export interface SessionIdentity {
  /** Auth0 subject, the key of the user in GY Accounts. */
  userId: string;
  /** Sent as `Authorization: Bearer` to the GY APIs. */
  idToken: string;
}

export async function getSessionIdentity(): Promise<SessionIdentity | null> {
  const session = await auth0.getSession();
  const idToken = session?.tokenSet?.idToken;
  if (!session?.user?.sub || !idToken) return null;
  return { userId: session.user.sub, idToken };
}

export async function requireSessionIdentity(): Promise<SessionIdentity> {
  const identity = await getSessionIdentity();
  if (!identity) throw ApiError.unauthorized();
  return identity;
}
