/* eslint-disable @typescript-eslint/no-explicit-any */
'use server';

import { POST as searchBooks } from '@/app/api/hardcover/route';
import HardcoverBook from '@/domain/HardcoverBook';
import { Book } from '@gycoding/nebula';
import { logger } from '@/utils/logger';
import { NextRequest } from 'next/server';

export default async function queryBooks(formData: FormData): Promise<Book[]> {
  const query = formData.get('title');

  try {
    // The handler runs here, in process: calling our own URL over HTTP needs the
    // right NEXT_PUBLIC_BASE_URL in every environment, and failed where it was missing.
    const response = await searchBooks(
      new NextRequest('http://localhost/api/hardcover', {
        method: 'POST',
        body: JSON.stringify({ query }),
      })
    );

    if (!response.ok) {
      const errorText = await response.text();
      logger.error('Hardcover book search failed', {
        additionalData: { body: errorText },
      });
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data: HardcoverBook[] = await response.json();

    // Filtrar y ordenar libros: primero los que tienen series
    const sortedBooks = [...data].sort((a, b) => {
      const aHasSeries = a.series && a.series.length > 0;
      const bHasSeries = b.series && b.series.length > 0;

      if (aHasSeries && !bHasSeries) return -1; // a va primero
      if (!aHasSeries && bHasSeries) return 1; // b va primero
      return 0; // mantienen su orden original
    });

    return sortedBooks;
  } catch (error: any) {
    logger.error('Hardcover book search failed', {}, error);
    throw new Error(`Failed to fetch books: ${error.message}`);
  }
}
