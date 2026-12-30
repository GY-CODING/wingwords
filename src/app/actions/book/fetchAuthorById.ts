'use server';

import { GET as getAuthor } from '@/app/api/hardcover/authors/[id]/route';
import HardcoverAuthor from '@/domain/HardcoverAuthor';
import { logger } from '@/utils/logger';
import { NextRequest } from 'next/server';

export default async function fetchAuthorById(
  id: number
): Promise<HardcoverAuthor | null> {
  // The handler runs here, in process: calling our own URL over HTTP needs the
  // right NEXT_PUBLIC_BASE_URL in every environment, and failed where it was missing.
  const response = await getAuthor(
    new NextRequest('http://localhost/api/hardcover/authors'),
    { params: Promise.resolve({ id: String(id) }) }
  );

  if (response.status === 404) return null;

  if (!response.ok) {
    logger.error('Hardcover author could not be retrieved', {
      additionalData: { status: response.status, body: await response.text() },
    });
    return null;
  }

  return response.json();
}
