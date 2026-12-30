'use server';

import { POST as searchAuthors } from '@/app/api/hardcover/authors/route';
import { logger } from '@/utils/logger';
import { NextRequest } from 'next/server';

export interface AuthorSearchResult {
  id: number;
  name: string;
  image: { url: string };
  booksCount: number;
}

export default async function queryAuthors(
  query: string
): Promise<AuthorSearchResult[]> {
  // The handler runs here, in process: calling our own URL over HTTP needs the
  // right NEXT_PUBLIC_BASE_URL in every environment, and failed where it was missing.
  const response = await searchAuthors(
    new NextRequest('http://localhost/api/hardcover/authors', {
      method: 'POST',
      body: JSON.stringify({ query }),
    })
  );

  if (!response.ok) {
    logger.error('Hardcover author search failed', {
      additionalData: { status: response.status, body: await response.text() },
    });
    throw new Error(`Hardcover author search failed: ${response.status}`);
  }

  return response.json();
}
