/* eslint-disable @typescript-eslint/no-explicit-any */
'use server';

import { GET as getBook } from '@/app/api/hardcover/[id]/route';
import HardcoverBook from '@/domain/HardcoverBook';
import { logger } from '@/utils/logger';
import { NextRequest } from 'next/server';

export default async function fetchBookById(
  id: string
): Promise<HardcoverBook> {
  try {
    // The handler runs here, in process: calling our own URL over HTTP needs the
    // right NEXT_PUBLIC_BASE_URL in every environment, and failed where it was missing.
    const response = await getBook(
      new NextRequest('http://localhost/api/hardcover'),
      { params: Promise.resolve({ id }) }
    );

    if (!response.ok) {
      const errorText = await response.text();
      logger.error('Hardcover book could not be retrieved', {
        additionalData: {
          bookId: id,
          status: response.status,
          body: errorText,
        },
      });
      throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
    }

    const data = await response.json();

    // La API ya devuelve el libro mapeado, no necesitamos mapearlo de nuevo
    return data as HardcoverBook;
  } catch (error: any) {
    logger.error(
      'Hardcover book could not be retrieved',
      { additionalData: { bookId: id } },
      error
    );
    throw new Error(`Failed to fetch books: ${error.message}`);
  }
}
