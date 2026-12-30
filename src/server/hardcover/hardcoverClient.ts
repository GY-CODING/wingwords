import 'server-only';
import { logger } from '@/utils/logger';

interface GraphQLResponse<TData> {
  data?: TData;
  errors?: { message?: string }[];
}

/** Posts a GraphQL query to Hardcover; HTTP and GraphQL errors are logged and thrown. */
export async function queryHardcover<TData>(
  query: string,
  variables: Record<string, unknown>
): Promise<TData | undefined> {
  const url = process.env.HARDCOVER_API_URL;
  const token = process.env.HARDCOVER_API_TOKEN;
  if (!url || !token) {
    logger.error('Hardcover API credentials are missing');
    throw new Error('Missing Hardcover API credentials');
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: token },
    body: JSON.stringify({ query, variables }),
  });
  if (!response.ok) {
    logger.error('Hardcover request failed', {
      status: response.status,
      error: await response.text(),
    });
    throw new Error(
      `Hardcover API failed: ${response.statusText || response.status}`
    );
  }
  const { data, errors } = (await response.json()) as GraphQLResponse<TData>;
  if (errors) {
    logger.error('Hardcover request failed', { errors });
    throw new Error(errors[0]?.message || 'GraphQL error');
  }
  return data;
}
