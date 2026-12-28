import 'server-only';
import { PageRequest } from '@gycoding/nebula';
import { Page } from '@/lib/http/page';
import { serverEnv } from '../config/serverEnv';
import { getSessionIdentity, requireSessionIdentity } from '../auth/session';
import { ApiError, EApiErrorCode, isApiErrorResponse } from './ApiError';

export enum EAuthMode {
  /** Fails with 401 when there is no session. */
  REQUIRED = 'required',
  /** Sends the token when there is a session (richer, user-specific data). */
  OPTIONAL = 'optional',
  NONE = 'none',
}

type HttpMethod = 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
type QueryValue = string | number | boolean | undefined;

export interface RequestOptions {
  auth?: EAuthMode;
  query?: Record<string, QueryValue>;
  body?: unknown;
}

function buildUrl(
  baseUrl: string,
  path: string,
  query?: RequestOptions['query']
): string {
  const url = new URL(`${baseUrl}${path}`);
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) url.searchParams.set(key, String(value));
  }
  return url.toString();
}

async function resolveAuthHeader(
  mode: EAuthMode
): Promise<Record<string, string>> {
  if (mode === EAuthMode.NONE) return {};
  const identity =
    mode === EAuthMode.REQUIRED
      ? await requireSessionIdentity()
      : await getSessionIdentity();
  return identity ? { Authorization: `Bearer ${identity.idToken}` } : {};
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function toApiError(response: Response, body: unknown): ApiError {
  if (isApiErrorResponse(body)) {
    return new ApiError({
      status: response.status,
      code: body.code,
      message: body.message,
      owner: body.owner,
    });
  }
  return new ApiError({
    status: response.status,
    code:
      response.status === 404
        ? EApiErrorCode.NOT_FOUND
        : EApiErrorCode.UPSTREAM_ERROR,
    message: typeof body === 'string' && body ? body : response.statusText,
  });
}

function toNetworkError(error: unknown): ApiError {
  const isTimeout =
    error instanceof DOMException && error.name === 'TimeoutError';
  return new ApiError({
    status: isTimeout ? 504 : 503,
    code: isTimeout ? EApiErrorCode.TIMEOUT : EApiErrorCode.NETWORK_ERROR,
    message: isTimeout
      ? `GY Books API did not answer in ${serverEnv.requestTimeoutMs}ms`
      : 'GY Books API is unreachable',
  });
}

interface RawResponse<TBody> {
  body: TBody;
  headers: Headers;
}

/**
 * Typed fetch against GY Books. `TResponse` comes from the nebula contract.
 * Always `no-store`: every resource is user-specific.
 */
async function send<TResponse>(
  method: HttpMethod,
  path: string,
  { auth = EAuthMode.REQUIRED, query, body }: RequestOptions = {},
  baseUrl: string = serverEnv.gyBooksApiUrl
): Promise<RawResponse<TResponse>> {
  const headers: Record<string, string> = {
    ...(await resolveAuthHeader(auth)),
    ...(body !== undefined && { 'Content-Type': 'application/json' }),
  };

  let response: Response;
  try {
    response = await fetch(buildUrl(baseUrl, path, query), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: 'no-store',
      signal: AbortSignal.timeout(serverEnv.requestTimeoutMs),
    });
  } catch (error) {
    throw toNetworkError(error);
  }

  const responseBody = await readBody(response);
  if (!response.ok) throw toApiError(response, responseBody);
  return { body: responseBody as TResponse, headers: response.headers };
}

async function request<TResponse>(
  method: HttpMethod,
  path: string,
  options?: RequestOptions
): Promise<TResponse> {
  return (await send<TResponse>(method, path, options)).body;
}

const HAS_NEXT_HEADER = 'x-has-next';

/** The back flags more pages in a header; a full page also means "maybe more". */
async function getPage<TItem>(
  path: string,
  { page, size }: PageRequest,
  options: Omit<RequestOptions, 'body' | 'query'> = {}
): Promise<Page<TItem>> {
  const { body, headers } = await send<TItem[]>('GET', path, {
    ...options,
    query: { page, size },
  });
  const items = body ?? [];
  const hasNextHeader = headers.get(HAS_NEXT_HEADER);
  return {
    items,
    hasNext:
      hasNextHeader === null ? items.length >= size : hasNextHeader === 'true',
  };
}

export const gyBooksClient = {
  get: <TResponse>(path: string, options?: Omit<RequestOptions, 'body'>) =>
    request<TResponse>('GET', path, options),
  getPage,
  post: <TResponse = void>(path: string, options?: RequestOptions) =>
    request<TResponse>('POST', path, options),
  patch: <TResponse = void>(path: string, options?: RequestOptions) =>
    request<TResponse>('PATCH', path, options),
  delete: <TResponse = void>(path: string, options?: RequestOptions) =>
    request<TResponse>('DELETE', path, options),
};

/** The one GY Accounts call the web makes: deleting the account, as the apps do. */
export const gyAccountsClient = {
  delete: async <TResponse = void>(path: string, options?: RequestOptions) =>
    (await send<TResponse>('DELETE', path, options, serverEnv.gyAccountsApiUrl))
      .body,
};
