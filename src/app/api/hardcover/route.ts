/* eslint-disable @typescript-eslint/no-explicit-any */
import { logger } from '@/utils/logger';
import { mapHardcoverBooksToList } from '@/mapper/mapHardcoverToBookToBook';
import {
  GET_BOOK_COVERS_QUERY,
  GET_BOOKS_BY_IDS_QUERY,
  SEARCH_BOOKS_QUERY,
} from '@/utils/constants/Query';
import { NextRequest, NextResponse } from 'next/server';

const BATCH_SIZE = 50;

/** Posts a GraphQL query to Hardcover; HTTP and GraphQL errors are logged and thrown. */
async function postGraphQL(
  apiUrl: string,
  apiKey: string,
  query: string,
  variables: Record<string, unknown>
): Promise<any> {
  const resp = await fetch(apiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: apiKey },
    body: JSON.stringify({ query, variables }),
  });
  if (!resp.ok) {
    const text = await resp.text();
    logger.error('Hardcover book search failed', {
      status: resp.status,
      error: text,
    });
    throw new Error(`Hardcover API failed: ${resp.statusText}`);
  }
  const data = await resp.json();
  if (data.errors) {
    logger.error('Hardcover book search failed', {
      errors: data.errors,
      errorMessage: data.errors[0]?.message,
    });
    throw new Error(data.errors[0]?.message || 'GraphQL error');
  }
  return data;
}

/** The books of any of the shapes Hardcover answers with (books, search, by pk). */
function extractRawBooks(data: any): any[] {
  const results = data.data?.search?.results;
  if (data.data?.books) return data.data.books;
  if (Array.isArray(results)) return results.map((h: any) => h.document || h);
  if (results?.hits) return results.hits.map((h: any) => h.document || h);
  if (data.data?.books_by_pk) return [data.data.books_by_pk];
  return [];
}

export async function POST(req: NextRequest) {
  try {
    const { ids, query, covers } = await req.json();

    const apiUrl = process.env.HARDCOVER_API_URL;
    const apiKey = process.env.HARDCOVER_API_TOKEN;

    if (!apiUrl || !apiKey) {
      logger.error('Hardcover API credentials are missing');
      return NextResponse.json(
        { error: 'Missing Hardcover API credentials' },
        { status: 500 }
      );
    }

    if (covers === true && Array.isArray(ids) && ids.length > 0) {
      return NextResponse.json(
        await fetchCovers(apiUrl, apiKey, ids.slice(0, 200))
      );
    }

    if (Array.isArray(ids) && ids.length > 0) {
      const chunks: number[][] = [];
      for (let i = 0; i < ids.length; i += BATCH_SIZE) {
        chunks.push(
          ids.slice(i, i + BATCH_SIZE).map((id: any) => Number.parseInt(id, 10))
        );
      }
      const chunkResults = await Promise.all(
        chunks.map(async (chunkIds) =>
          extractRawBooks(
            await postGraphQL(apiUrl, apiKey, GET_BOOKS_BY_IDS_QUERY, {
              ids: chunkIds,
            })
          )
        )
      );
      const mappedBooks = mapHardcoverBooksToList(chunkResults.flat());
      logger.info('Hardcover book search completed', {
        idCount: ids.length,
        resultCount: mappedBooks.length,
      });
      return NextResponse.json(mappedBooks);
    }

    if (typeof query !== 'string') {
      return NextResponse.json(
        { error: 'Invalid request: must provide ids[] or query' },
        { status: 400 }
      );
    }

    const data = await postGraphQL(apiUrl, apiKey, SEARCH_BOOKS_QUERY, {
      query,
    });
    const rawBooks = extractRawBooks(data);
    logger.debug('Hardcover book search completed', {
      query,
      rawCount: rawBooks.length,
      dataKeys: Object.keys(data.data ?? {}),
    });

    const mappedBooks = mapHardcoverBooksToList(rawBooks);
    logger.info('Hardcover book search completed', {
      query,
      resultCount: mappedBooks.length,
    });
    return NextResponse.json(mappedBooks);
  } catch (error) {
    logger.error('Hardcover book search failed', {
      error: error instanceof Error ? error.message : String(error),
    });
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

/** `{ [bookId]: coverUrl }`, without the editions the full query brings. */
async function fetchCovers(
  apiUrl: string,
  apiKey: string,
  ids: unknown[]
): Promise<Record<string, string>> {
  const numericIds = ids
    .map((id) => Number.parseInt(String(id), 10))
    .filter(Number.isFinite);
  const resp = await fetch(apiUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: apiKey },
    body: JSON.stringify({
      query: GET_BOOK_COVERS_QUERY,
      variables: { ids: numericIds },
    }),
  });
  if (!resp.ok) throw new Error(`Hardcover API failed: ${resp.statusText}`);
  const d = await resp.json();
  if (d.errors) throw new Error(d.errors[0]?.message || 'GraphQL error');
  const result: Record<string, string> = {};
  for (const book of d.data?.books ?? []) {
    if (book.image?.url) result[String(book.id)] = book.image.url;
  }
  return result;
}
