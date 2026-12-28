import 'server-only';
import { NextRequest, NextResponse } from 'next/server';
import { logger } from '@/utils/logger';
import { ApiError, isApiError } from './ApiError';

type RouteParams = Record<string, string>;

interface RouteContext<TParams extends RouteParams> {
  params: Promise<TParams>;
}

export interface RouteInput<TParams extends RouteParams> {
  params: TParams;
  searchParams: URLSearchParams;
}

const UNEXPECTED_ERROR = new ApiError({
  status: 500,
  code: 'SERVER_ERROR',
  message: 'Unexpected error',
});

export function toErrorResponse(error: unknown, route: string): NextResponse {
  const apiError = isApiError(error) ? error : UNEXPECTED_ERROR;
  if (apiError.status >= 500) {
    logger.error('Route failed', {
      route,
      status: apiError.status,
      code: apiError.code,
      additionalData: {
        error: error instanceof Error ? error.message : String(error),
      },
    });
  }
  return NextResponse.json(apiError.toResponseBody(), {
    status: apiError.status,
  });
}

/**
 * Read-only route for SWR. Mutations go through server actions.
 * Auth is enforced by the repository the loader calls, not by the URL.
 */
export function createGetHandler<
  TResponse,
  TParams extends RouteParams = RouteParams,
>(load: (input: RouteInput<TParams>) => Promise<TResponse>) {
  return async (
    request: NextRequest,
    context: RouteContext<TParams>
  ): Promise<NextResponse> => {
    try {
      const params = await context.params;
      const data = await load({
        params,
        searchParams: request.nextUrl.searchParams,
      });
      return NextResponse.json(data ?? null);
    } catch (error) {
      return toErrorResponse(error, request.nextUrl.pathname);
    }
  };
}

export function readIntParam(
  searchParams: URLSearchParams,
  name: string,
  fallback: number
): number {
  const raw = searchParams.get(name);
  if (raw === null) return fallback;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 0) {
    throw ApiError.invalidRequest(`"${name}" must be a non-negative integer`);
  }
  return value;
}
