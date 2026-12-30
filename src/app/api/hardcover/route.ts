/* eslint-disable @typescript-eslint/no-explicit-any */
import { logger } from '@/utils/logger';
import { mapHardcoverBooksToList } from '@/mapper/mapHardcoverToBookToBook';
import { catalogue } from '@/server/hardcover/catalogue';
import { queryHardcover } from '@/server/hardcover/hardcoverClient';
import { SEARCH_BOOKS_QUERY } from '@/utils/constants/Query';
import { NextRequest, NextResponse } from 'next/server';

const MAX_COVERS = 200;

/** Hardcover answers a search with a list, or with `hits` that wrap each book. */
function extractHits(results: any): any[] {
  const hits = Array.isArray(results) ? results : (results?.hits ?? []);
  return hits.map((hit: any) => hit.document || hit);
}

async function searchBooks(query: string) {
  const data = await queryHardcover<any>(SEARCH_BOOKS_QUERY, { query });
  return mapHardcoverBooksToList(extractHits(data?.search?.results));
}

/**
 * - `{ ids, editions? }`: books, each with its edition in `editions`
 *   (`{ [bookId]: editionId }`)
 * - `{ ids, covers: true }`: `{ [bookId]: coverUrl }`
 * - `{ query }`: search
 */
export async function POST(req: NextRequest) {
  try {
    const { ids, query, covers, editions } = await req.json();

    if (Array.isArray(ids) && ids.length > 0) {
      return NextResponse.json(
        covers === true
          ? await catalogue.getCovers(ids.slice(0, MAX_COVERS))
          : await catalogue.getBooks(ids, editions ?? {})
      );
    }
    if (typeof query === 'string')
      return NextResponse.json(await searchBooks(query));
    return NextResponse.json(
      { error: 'Invalid request: must provide ids[] or query' },
      { status: 400 }
    );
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
