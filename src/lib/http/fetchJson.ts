import { ApiErrorResponse } from '@gycoding/nebula';

/** Error thrown in the browser when an `/api/*` route fails. */
export class HttpError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
  }
}

/** SWR fetcher for the app's own GET routes. */
export async function fetchJson<TResponse>(url: string): Promise<TResponse> {
  const response = await fetch(url, { credentials: 'same-origin' });
  if (response.ok) return (await response.json()) as TResponse;

  const body = (await response
    .json()
    .catch(() => null)) as Partial<ApiErrorResponse> | null;
  throw new HttpError(
    response.status,
    body?.code ?? 'HTTP_ERROR',
    body?.message ?? response.statusText
  );
}
