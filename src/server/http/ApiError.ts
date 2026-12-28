import { ApiErrorResponse, EApiErrorOwner } from '@gycoding/nebula';

export enum EApiErrorCode {
  UNAUTHORIZED = 'UNAUTHORIZED',
  NOT_FOUND = 'NOT_FOUND',
  TIMEOUT = 'TIMEOUT',
  NETWORK_ERROR = 'NETWORK_ERROR',
  INVALID_REQUEST = 'INVALID_REQUEST',
  UPSTREAM_ERROR = 'UPSTREAM_ERROR',
}

/** Error raised by the server API layer, shaped like the GYCODING `Error Response`. */
export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly owner?: EApiErrorOwner;

  constructor({ status, code, message, owner }: ApiErrorInit) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.owner = owner;
  }

  static unauthorized(): ApiError {
    return new ApiError({
      status: 401,
      code: EApiErrorCode.UNAUTHORIZED,
      message: 'A user session is required.',
    });
  }

  static invalidRequest(message: string): ApiError {
    return new ApiError({
      status: 400,
      code: EApiErrorCode.INVALID_REQUEST,
      message,
    });
  }

  toResponseBody(): ApiErrorResponse {
    return {
      code: this.code,
      message: this.message,
      status: this.status,
      owner: this.owner ?? EApiErrorOwner.GYCODING,
    };
  }
}

interface ApiErrorInit {
  status: number;
  code: string;
  message: string;
  owner?: EApiErrorOwner;
}

export const isApiError = (error: unknown): error is ApiError =>
  error instanceof ApiError;

export function isApiErrorResponse(body: unknown): body is ApiErrorResponse {
  if (typeof body !== 'object' || body === null) return false;
  const candidate = body as Partial<ApiErrorResponse>;
  return (
    typeof candidate.code === 'string' && typeof candidate.message === 'string'
  );
}
